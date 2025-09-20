const message = require("../Models/message");
const projects = require("../Models/projects");
const ThrowError = require("../utils/Error")

const { initPinecone } = require("../utils/pine");

const { GoogleGenAI  } = require("@google/genai");
const gemini = new GoogleGenAI ({ apiKey: process.env.GEMINI_API_KEY });


const GetMessage = async (req, res) => {
    try {
        const { ProjectId } = req.params;
        const { Message } = req.body;

        if (!Message) {
            throw new Error("Message and MessageBy are required");
        }


        const project = await projects.findById(ProjectId);
        if (!project) throw new Error("Project not found");


        if (project.User.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized" });
        }


        const newMessage = await message.create({
            ProjectId,
            User: req.user.id,
            Message: Message,
            MessageBy: 'user'
        });

        await newMessage.save()



        const index = await initPinecone();

        const response = await index.searchRecords({
            query: {
                topK: 10,
                inputs: { text: Message },
                includeMetadata: true,
                filter: { document_id: { $eq: ProjectId } }
            },
        });

        const contents = response.result.hits.length>0?response.result.hits: "No Data Found ON DB , YOU ARE ONLINE AI TUTOR THAT RESPONSE ACCORDING TO CONTENT IF NO CONTENT FOUND ANS *** This is not from db db doesnt found any thing on user search query"


        const geminiResponse = await gemini.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Answer the question based on the context below:\n\nContext:\n${contents[0].fields.text}\n\nQuestion: ${Message}`,
        });

        const answer = geminiResponse.text;


        const newMessage2 = await message.create({
            ProjectId,
            User: req.user.id,
            Message: answer,
            MessageBy: 'ai'

        });

        await newMessage2.save();

        return res.status(200).json({
            MessageBy: 'ai',
            Message: answer
        })

    } catch (error) {
        console.log(error)
        return ThrowError(res, error)
    }
}

const GetAllMessages = async (req, res) => {
    try {
        const { ProjectId } = req.params;


        const project = await projects.findById(ProjectId);
        if (!project) throw new Error("Project not found");


        if (project.User.toString() !== req.user.id) {
            return res.status(403).json({ message: "Unauthorized" });
        }


        const messages = await message.find({ ProjectId })
            .sort({ createdAt: 1 }); // oldest first

        res.status(200).json({
            success: true,
            messages
        });
    } catch (error) {
        return ThrowError(res, error);
    }
};


module.exports = { GetMessage, GetAllMessages }



