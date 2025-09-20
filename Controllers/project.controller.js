const message = require("../Models/message");
const Project = require("../Models/projects");
const ThrowError = require("../utils/Error"); // your error handler


const dotenv = require('dotenv')

dotenv.config()


const { RecursiveCharacterTextSplitter } = require("langchain/text_splitter");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const gemini = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

const { initPinecone } = require("../utils/pine");


const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

// Add a new project
const addProject = async (req, res) => {
    try {
        const { Name, Description } = req.body;

        const file = req.file

        if (!file) throw new Error("No File Found")

        if (!Name || !Description) {
            throw new Error("Name and Description are required");
        }



        let extractedText = "";



        const ext = file.originalname.split(".").pop().toLowerCase();

        if (ext === "pdf") {
            const pdfData = await pdfParse(file.buffer);
            extractedText = pdfData.text;

        } else if (ext === "docx") {
            const result = await mammoth.extractRawText({ buffer: file.buffer });
            extractedText = result.value;

        } else if (ext === "txt") {
            extractedText = file.buffer.toString("utf-8");

        } else {
            throw new Error("Unsupported file type. Use PDF, DOCX, or TXT.");
        }

        if (extractedText.length < 5) {
            throw new Error("Can't Find Proper Text Please add Other file")
        }

        const project = await Project.create({
            Name,
            Description,
            User: req.user.id // from JWT middleware
        });



        const myChunks = await getChunks(extractedText)

        const embedings = await getRecords(myChunks, project._id.toString())



        //Add In Vector DB

        await storeEmbeddings(project._id, embedings)

        res.status(201).json({
            success: true,
            message: "Project added successfully",
            project
        });
    } catch (error) {
        console.log(error)
        return ThrowError(res, error);
    }
};

// Edit / Update project
const updateProject = async (req, res) => {
    try {
        const { id } = req.params; // project id
        const { Name, Description } = req.body;

        const project = await Project.findById(id);
        if (!project) throw new Error("Project not found");

        // Verify that the logged-in user owns this project
        if (project.User.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        // Update fields if provided
        if (Name) project.Name = Name;
        if (Description) project.Description = Description;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project
        });
    } catch (error) {
        return ThrowError(res, error);
    }
};

const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await Project.findById(id);

        if (!project) throw new Error("Project not found");

        if (project.User.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        await project.deleteOne();

        await message.deleteMany({ ProjectId: id })

        //also Delete In Vector DB

        const index = await initPinecone();

        await index.deleteMany({
            document_id: { $eq: id },
        });


        res.status(200).json({ success: true, message: "Project deleted" });
    } catch (error) {
        return ThrowError(res, error);
    }
};

const togglePinProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { pin } = req.query;


        if (pin !== "true" && pin !== "false") {
            return res.status(400).json({ message: "Invalid 'pin' query parameter" });
        }

        const project = await Project.findById(id);
        if (!project) throw new Error("Project not found");

        // Verify the logged-in user owns this project
        if (project.User.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        project.IsPinned = pin === "true";
        await project.save();

        const projectsToSend = await Project.find({User:req.user.id}).sort({IsPinned:-1,createdAt:-1})

        res.status(200).json({
            success: true,
            message: `Project ${project.IsPinned ? "pinned" : "unpinned"} successfully`,
            projects:projectsToSend
        });
    } catch (error) {
        return ThrowError(res, error);
    }
};

module.exports = {
    addProject,
    updateProject,
    deleteProject,
    togglePinProject
};





//get chunks

async function getChunks(text, chunkSize = 500, chunkOverlap = 100) {
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize,
        chunkOverlap,
    });
    const chunks = await splitter.splitText(text);
    return chunks; // returns array of strings
}



//embed Texts

async function getRecords(chunks, projectId) {
    const datas = chunks.map((itm, idx) => {
        return {
            id: projectId + ' chunk - ' + idx,
            text: itm,
            document_id: projectId
        }
    })
    return datas
}


async function storeEmbeddings(projectId, datas) {
    const index = await initPinecone();
    const BATCH_SIZE = 90;
    for (let i = 0; i < datas.length; i += BATCH_SIZE) {
        const batch = datas.slice(i, i + BATCH_SIZE);
        await index.upsertRecords(batch);
    }
}


