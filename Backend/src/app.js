const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const { MulterError } = require("multer")

const app = express()

app.set("trust proxy", 1)
app.use(express.json())
app.use(cookieParser())

const getAllowedOrigins = () => (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)

const isLocalDevOrigin = (origin) =>
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true)
        }

        if (getAllowedOrigins().includes(origin)) {
            return callback(null, true)
        }

        if (process.env.NODE_ENV !== "production" && isLocalDevOrigin(origin)) {
            return callback(null, true)
        }

        return callback(null, false)
    },
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

app.use((err, req, res, next) => {
    console.error(err)

    if (err instanceof MulterError) {
        return res.status(400).json({ message: err.message })
    }

    res.status(500).json({ message: "Internal server error" })
})

module.exports = app
