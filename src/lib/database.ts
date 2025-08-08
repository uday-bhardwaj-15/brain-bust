import mongoose from "mongoose";

// Question Types
const questionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    required: true,
    enum: ["categorize", "cloze", "comprehension"],
  },
  title: { type: String, required: true },
  description: String,
  image: String,
  required: { type: Boolean, default: true },
  points: { type: Number, default: 1 },

  // Categorize specific fields
  categories: [String],
  items: [String],
  correctMapping: Map,

  // Cloze specific fields
  passage: String,
  blanks: [
    {
      id: String,
      options: [String],
      correctAnswer: String,
    },
  ],

  // Comprehension specific fields
  comprehensionText: String,
  questions: [
    {
      id: String,
      question: String,
      type: { type: String, enum: ["mcq", "text"], default: "mcq" },
      options: [String],
      correctAnswer: String,
    },
  ],
});

// Form Schema
const formSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  headerImage: String,
  questions: [questionSchema],
  settings: {
    isPublic: { type: Boolean, default: true },
    allowMultipleSubmissions: { type: Boolean, default: false },
    showResults: { type: Boolean, default: false },
    timeLimit: Number,
  },
  createdBy: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Response Schema
const responseSchema = new mongoose.Schema({
  formId: { type: String, required: true }, // Changed to String for compatibility
  submittedBy: String,
  answers: [
    {
      questionId: String,
      answer: mongoose.Schema.Types.Mixed,
    },
  ],
  score: Number,
  timeSpent: Number,
  submittedAt: { type: Date, default: Date.now },
});

// Models - Use existing models if already compiled
export const Form = mongoose.models.Form || mongoose.model("Form", formSchema);
export const Response =
  mongoose.models.Response || mongoose.model("Response", responseSchema);

// In-memory storage fallback
let inMemoryForms: any[] = [];
let inMemoryResponses: any[] = [];
let isUsingInMemory = false;
let connectionPromise: Promise<typeof mongoose> | null = null;

// Database connection for Next.js
export const connectDatabase = async () => {
  // Skip connection during build time

  if (process.env.NODE_ENV === "production" && !process.env.MONGODB_URI) {
    isUsingInMemory = true;
    return null;
  }

  // Return existing connection promise if already connecting
  if (connectionPromise) {
    return connectionPromise;
  }

  // Return if already connected
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const mongoUri = process.env.MONGODB_URI || "";
  console.log(mongoUri);
  // If no MongoDB URI is provided, use in-memory storage
  if (!mongoUri || mongoUri.trim() === "") {
    console.log("📝 No MONGODB_URI provided, using in-memory storage");
    isUsingInMemory = true;
    return null;
  }

  try {
    connectionPromise = mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Reduced timeout
      connectTimeoutMS: 5000,
      maxPoolSize: 10,
      minPoolSize: 2,
      bufferCommands: false,
      retryWrites: true,
      maxIdleTimeMS: 30000,
    });

    const connection = await connectionPromise;
    console.log("✅ Connected to MongoDB successfully");
    isUsingInMemory = false;
    return connection;
  } catch (error) {
    console.warn(
      "⚠️ MongoDB connection failed, using in-memory storage as fallback",
    );
    console.warn("💡 To fix: Set a valid MONGODB_URI environment variable");
    isUsingInMemory = true;
    connectionPromise = null;
    return null;
  }
};

// In-memory storage helpers
export const getInMemoryData = () => ({
  forms: inMemoryForms,
  responses: inMemoryResponses,
  isUsingInMemory,
});

export const addInMemoryForm = (form: any) => {
  const formWithId = {
    ...form,
    _id: `form_${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  inMemoryForms.push(formWithId);
  return formWithId;
};

export const updateInMemoryForm = (id: string, updates: any) => {
  const index = inMemoryForms.findIndex((f) => f._id === id);
  if (index >= 0) {
    inMemoryForms[index] = {
      ...inMemoryForms[index],
      ...updates,
      updatedAt: new Date(),
    };
    return inMemoryForms[index];
  }
  return null;
};

export const deleteInMemoryForm = (id: string) => {
  const index = inMemoryForms.findIndex((f) => f._id === id);
  if (index >= 0) {
    return inMemoryForms.splice(index, 1)[0];
  }
  return null;
};

export const addInMemoryResponse = (response: any) => {
  const responseWithId = {
    ...response,
    _id: `response_${Date.now()}`,
    submittedAt: new Date(),
  };
  inMemoryResponses.push(responseWithId);
  return responseWithId;
};

// Unified Data Access Layer for Next.js
export class DataAccess {
  static async getAllForms() {
    await connectDatabase();

    if (isUsingInMemory) {
      return [...inMemoryForms].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    }
    return await Form.find().sort({ updatedAt: -1 });
  }

  static async getFormById(id: string) {
    await connectDatabase();

    if (isUsingInMemory) {
      return inMemoryForms.find((f) => f._id === id);
    }
    return await Form.findById(id);
  }

  static async createForm(formData: any) {
    await connectDatabase();

    if (isUsingInMemory) {
      return addInMemoryForm(formData);
    }
    const newForm = new Form({
      ...formData,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return await newForm.save();
  }

  static async updateForm(id: string, updates: any) {
    await connectDatabase();

    if (isUsingInMemory) {
      return updateInMemoryForm(id, updates);
    }
    return await Form.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true },
    );
  }

  static async deleteForm(id: string) {
    await connectDatabase();

    if (isUsingInMemory) {
      return deleteInMemoryForm(id);
    }
    return await Form.findByIdAndDelete(id);
  }

  static async duplicateForm(id: string) {
    const originalForm = await this.getFormById(id);
    if (!originalForm) return null;

    const duplicatedFormData = {
      title: `${originalForm.title} (Copy)`,
      description: originalForm.description,
      headerImage: originalForm.headerImage,
      questions: originalForm.questions,
      settings: originalForm.settings,
      createdBy: originalForm.createdBy,
    };

    return await this.createForm(duplicatedFormData);
  }

  static async createResponse(responseData: any) {
    await connectDatabase();

    if (isUsingInMemory) {
      return addInMemoryResponse(responseData);
    }
    const newResponse = new Response({
      ...responseData,
      submittedAt: new Date(),
    });
    return await newResponse.save();
  }

  static async getFormResponses(formId: string) {
    await connectDatabase();

    if (isUsingInMemory) {
      return inMemoryResponses
        .filter((r) => r.formId === formId)
        .sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime(),
        );
    }
    return await Response.find({ formId }).sort({ submittedAt: -1 });
  }

  static async deleteResponse(id: string) {
    await connectDatabase();

    if (isUsingInMemory) {
      const index = inMemoryResponses.findIndex((r) => r._id === id);
      if (index >= 0) {
        return inMemoryResponses.splice(index, 1)[0];
      }
      return null;
    }
    return await Response.findByIdAndDelete(id);
  }

  static getStorageInfo() {
    return {
      isUsingInMemory,
      mode: isUsingInMemory ? "in-memory" : "mongodb",
      formsCount: isUsingInMemory ? inMemoryForms.length : null,
      responsesCount: isUsingInMemory ? inMemoryResponses.length : null,
      note: isUsingInMemory
        ? "Data will not persist between restarts"
        : "Data persists in MongoDB",
    };
  }
}
