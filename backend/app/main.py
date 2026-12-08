from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.job_routes import router as job_router
from app.routes.import_routes import router as import_router

app = FastAPI(
    title = "Job Import System API",
    description= "Backend API for importing and tracking job listings",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000",
	"https://job-import-system-amber.vercel.app" ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# register the jobs API routes
app.include_router(job_router)
app.include_router(import_router)

@app.get("/")
def home():
    return {
        "message" : "Job import System API is running!"
    }


@app.get("/api/health")
def health_check():
    return {
        "status" : "healthy" ,
        "service" : "Job Import System API"
    }
