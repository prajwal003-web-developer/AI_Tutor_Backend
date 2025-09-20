

const ThrowError = (res,error)=>{
    return res.status(500).json({
        message:error.message,
        error:error
    })
}

module.exports = ThrowError