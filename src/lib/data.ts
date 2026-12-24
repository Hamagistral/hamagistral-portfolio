export type Key = {
  slug: string;
  label: string;
  href?: string;
};

// 24 keys, laid out 6 x 4.
export const KEYS: Key[] = [
  { slug: "python", label: "Python" },
  { slug: "googlecloud", label: "Google Cloud" },
  { slug: "googlebigquery", label: "BigQuery" },
  { slug: "apacheairflow", label: "Airflow" },
  { slug: "dbt", label: "dbt" },
  { slug: "apachespark", label: "Spark" },
  { slug: "apachekafka", label: "Kafka" },
  { slug: "docker", label: "Docker" },
  { slug: "terraform", label: "Terraform" },
  { slug: "postgresql", label: "PostgreSQL" },
  { slug: "mongodb", label: "MongoDB" },
  { slug: "snowflake", label: "Snowflake" },
  { slug: "streamlit", label: "Streamlit" },
  { slug: "fastapi", label: "FastAPI" },
  { slug: "react", label: "React" },
  { slug: "nextdotjs", label: "Next.js" },
  { slug: "tailwindcss", label: "Tailwind" },
  { slug: "scikitlearn", label: "scikit-learn" },
  { slug: "tensorflow", label: "TensorFlow" },
  { slug: "huggingface", label: "Hugging Face" },
  { slug: "langchain", label: "LangChain" },
  { slug: "pandas", label: "pandas" },
  { slug: "git", label: "Git" },
  { slug: "linux", label: "Linux" },
];

export type Experience = {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
  tags: string[];
};

export const EXPERIENCE: Experience[] = [
  {
    role: "Data & AI Engineer",
    company: "Sopra Steria",
    location: "Toulouse, France",
    period: "Oct 2026 – Present",
    bullets: [],
    tags: [],
  },
  {
    role: "Data & AI Engineer",
    company: "Airbus",
    location: "Toulouse, France",
    period: "Sep 2025 – Aug 2026",
    bullets: [
      "Built an LLM-based system that surfaces recurring non-conformities in A330/A350 customer quality data.",
      "Designed a RAG pipeline that classifies quality points and retrieves the applicable acceptance criteria, cutting manual search time.",
      "Built an end-to-end XGBoost pipeline predicting customer presentation dates: MAE of 4.1 days, 87% of predictions within 7 days.",
      "Maintained the A330/A350 customer quality dashboard and added new KPIs for management.",
    ],
    tags: ["Skywise", "Python", "PySpark", "Scikit-learn", "XGBoost", "Gemini", "RAG"],
  },
  {
    role: "Analytics & AI Engineer",
    company: "Blent.ai",
    location: "Paris, France",
    period: "Feb 2024 – Jul 2025",
    bullets: [
      "Built ELT pipelines feeding the Customer Data Platform from 5+ sources, plus Reverse ETL flows for daily-updated marketing segments.",
      "Migrated orchestration from Mage to Airflow, with monitoring and alerting, and reporting from Looker Studio to Metabase.",
      "Developed Blent Copilot, an AI assistant that cut student support response time from hours to seconds.",
      "Built a multimodal RAG pipeline to automate the grading of student projects.",
      "Delivered an AI MVP for the DGAC that extracts and structures monthly data from 300 French aerodromes.",
    ],
    tags: ["Airflow", "dbt", "BigQuery", "Airbyte", "Mage", "Metabase", "LangChain", "HuggingFace", "OpenAI API", "Pinecone"],
  },
  {
    role: "Machine Learning Intern",
    company: "3D Smart Factory",
    location: "Casablanca, Morocco",
    period: "Jul 2023 – Sep 2023",
    bullets: [
      "Deployed a 3D tooth segmentation model as a serverless AWS API, cutting infrastructure costs by 98% ($85/month to $1.3 per 1,000 requests).",
      "Delivered an interactive web interface for exploring the 3D segmentations.",
    ],
    tags: ["Python", "FastAPI", "Docker", "AWS Lambda", "React", "Three.js"],
  },
];

export type Certification = {
  name: string;
  issuer: string;
  year: string;
};

export const CERTIFICATIONS: Certification[] = [
  { name: "GCP Professional Cloud Architect", issuer: "Google", year: "2026" },
  { name: "GCP Professional Data Engineer", issuer: "Google", year: "2024" },
  { name: "dbt Fundamentals", issuer: "dbt Labs", year: "2023" },
  { name: "Apache Airflow", issuer: "Astronomer", year: "2023" },
  { name: "Data Scientist", issuer: "DataCamp", year: "2022" },
  { name: "Machine Learning with Python", issuer: "freeCodeCamp", year: "2022" },
];

export type SkillGroup = {
  category: string;
  items: string[];
};

export const SKILLS: SkillGroup[] = [
  {
    category: "Data Engineering",
    items: ["Airflow", "dbt", "Spark", "Kafka", "Airbyte", "Mage", "pandas", "Skywise"],
  },
  {
    category: "AI & ML",
    items: ["PyTorch", "TensorFlow", "Scikit-learn", "LangChain", "HuggingFace", "RAG", "MLflow", "CrewAI", "n8n", "LangGraph", "Fine-tuning", "MLOps"],
  },
  {
    category: "Databases & Warehouses",
    items: ["BigQuery", "Snowflake", "PostgreSQL", "Supabase", "Redis", "pgVector", "MongoDB", "Oracle", "Pinecone", "ChromaDB"],
  },
  {
    category: "Cloud & DevOps",
    items: ["Google Cloud", "AWS", "Docker", "Terraform", "GitHub Actions"],
  },
  {
    category: "Web Development",
    items: ["React", "Next.js", "TypeScript", "Tailwind", "REST APIs", "FastAPI", "Django", "Streamlit"],
  },
  { category: "Languages & Tools", items: ["Python", "Java", "C", "Git", "Linux", "Jira", "ClickUp"] },
];

export type Project = {
  title: string;
  category: string;
  description: string;
  image?: string;
  tags: string[];
  demo?: string;
  github?: string;
  featured?: boolean;
};

export const PROJECTS: Project[] = [
  {
    title: "CraftCourse",
    category: "AI-powered learning platform (500+ users)",
    description:
      "AI-powered platform generating personalized learning roadmaps, with a real-time AI tutor and full gamification system.",
    image: "/projects/craftcourse.png",
    tags: ["Next.js", "Supabase", "pgvector", "Gemini API", "Hetzner VPS", "Stripe"],
    demo: "https://craftcourse.app",
    featured: true,
  },
  {
    title: "PixelWallet",
    category: "Web app",
    description:
      "Secure gaming wallet for minors that lets young players manage in-game purchases with parental controls and spending limits.",
    image: "/projects/pixelwallet.webp",
    tags: ["React", "Next.js", "Vercel"],
    demo: "https://pixelwallet-2qqllelj8-hamzas-projects-a8089634.vercel.app/",
  },
  {
    title: "TeethSeg",
    category: "AI / 3D web app",
    description:
      "3D tooth segmentation, deployed serverless on AWS, cutting cost from $85/mo to $1.3/1k requests.",
    image: "/projects/teethseg.png",
    tags: ["React", "Three.js", "FastAPI", "AWS Lambda"],
    demo: "https://teethseg-ai.vercel.app/",
    github: "https://github.com/Hamagistral/TeethSeg",
    featured: true,
  },
  {
    title: "Decathlon Chat",
    category: "AI chatbot",
    description:
      "Customer service chatbot trained on Decathlon Morocco data using RAG architecture for accurate, context-aware responses.",
    image: "/projects/decathlonchat.PNG",
    tags: ["Streamlit", "Langchain", "ChromaDB", "OpenAI API"],
    demo: "https://decathlon-chatbot.streamlit.app/",
    github: "https://github.com/Hamagistral/decathlon-chatbot",
  },
  {
    title: "GPTube",
    category: "AI app",
    description:
      "YouTube video summarizer and Q&A using Whisper transcription, LangChain retrieval, and a Streamlit UI.",
    image: "/projects/gptube.png",
    tags: ["Whisper", "LangChain", "Streamlit"],
    demo: "https://gptube.streamlit.app/",
    github: "https://github.com/Hamagistral/GPTube",
  },
  {
    title: "BrandGenie",
    category: "Web + AI",
    description:
      "AI branding assistant powered by OpenAI models that generates brand names, slogans, keywords, and advertising copy for businesses.",
    image: "/projects/brandgenie.png",
    tags: ["React", "OpenAI API", "Vite", "Vercel"],
    demo: "https://brandgenie.vercel.app",
    github: "https://github.com/Hamagistral/BrandGenie",
  },
  {
    title: "Course Recommender",
    category: "ML system",
    description:
      "Coursera recommendation engine using BERT embeddings, MLflow experiment tracking, served via FastAPI.",
    image: "/projects/mlrecommender.png",
    tags: ["BERT", "MLflow", "FastAPI", "Python"],
    github: "https://github.com/Hamagistral",
  },
  {
    title: "NYC Taxi Analytics",
    category: "Data engineering",
    description:
      "NYC taxi records analysis using Mage ETL, GCP Storage, BigQuery data modeling, and Looker Studio dashboards.",
    image: "/projects/nyctaxi-etl.png",
    tags: ["Mage", "BigQuery", "Looker Studio"],
    demo: "https://bit.ly/nyctaxi-dashboard",
    github: "https://github.com/Hamagistral/NYCTaxi-Analytics-ETL",
    featured: true,
  },
  {
    title: "Data Engineering Jobs",
    category: "Data analytics",
    description:
      "Analyzing the Data Engineers job market in the USA and predicting salaries with ML models trained on Glassdoor data.",
    image: "/projects/dataeng.PNG",
    tags: ["Python", "Streamlit", "Scikit-learn", "Pandas", "Plotly"],
    demo: "https://jobsglassdoor-dataengineers.streamlit.app/",
    github: "https://github.com/Hamagistral/DataEngineers-Glassdoor",
  },
];

export const SOCIALS = {
  github: "https://github.com/Hamagistral",
  linkedin: "https://www.linkedin.com/in/hamza-elbelghiti/",
  medium: "https://medium.com/@hamza.lbelghiti",
  youtube: "https://www.youtube.com/channel/UCfO7NQVb2LYHIejfJSmst6Q",
  email: "hamza.lbelghiti@gmail.com",
};

export const RESUME_URL = "/pdf/Resume_Hamza_ELBELGHITI_en.pdf";
