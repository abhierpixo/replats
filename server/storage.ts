import { 
  users, resumes, analysisResults, payments,
  type User, type InsertUser, 
  type Resume, type InsertResume,
  type AnalysisResult, type InsertAnalysisResult,
  type Payment, type InsertPayment
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User>;
  updateUserStripeInfo(userId: number, info: { customerId: string; subscriptionId: string }): Promise<User>;
  
  // Resume operations
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: number): Promise<Resume | undefined>;
  getUserResumes(userId?: number): Promise<Resume[]>;
  updateResumeStatus(id: number, status: string): Promise<Resume | undefined>;
  
  // Analysis operations
  createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult>;
  getAnalysisResult(resumeId: number): Promise<AnalysisResult | undefined>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(resumeId: number): Promise<Payment | undefined>;
  updatePaymentStatus(id: number, status: string): Promise<Payment | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private resumes: Map<number, Resume>;
  private analysisResults: Map<number, AnalysisResult>;
  private payments: Map<number, Payment>;
  private currentUserId: number;
  private currentResumeId: number;
  private currentAnalysisId: number;
  private currentPaymentId: number;

  constructor() {
    this.users = new Map();
    this.resumes = new Map();
    this.analysisResults = new Map();
    this.payments = new Map();
    this.currentUserId = 1;
    this.currentResumeId = 1;
    this.currentAnalysisId = 1;
    this.currentPaymentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id, email: insertUser.email || null, stripeCustomerId: null, stripeSubscriptionId: null };
    this.users.set(id, user);
    return user;
  }

  async updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    const updated = { ...user, stripeCustomerId };
    this.users.set(userId, updated);
    return updated;
  }

  async updateUserStripeInfo(userId: number, info: { customerId: string; subscriptionId: string }): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    const updated = { ...user, stripeCustomerId: info.customerId, stripeSubscriptionId: info.subscriptionId };
    this.users.set(userId, updated);
    return updated;
  }

  async createResume(insertResume: InsertResume): Promise<Resume> {
    const id = this.currentResumeId++;
    const resume: Resume = { 
      ...insertResume, 
      id, 
      userId: null,
      analysisStatus: "pending",
      createdAt: new Date()
    };
    this.resumes.set(id, resume);
    return resume;
  }

  async getResume(id: number): Promise<Resume | undefined> {
    return this.resumes.get(id);
  }

  async getUserResumes(userId?: number): Promise<Resume[]> {
    return Array.from(this.resumes.values()).filter(
      resume => !userId || resume.userId === userId
    );
  }

  async updateResumeStatus(id: number, status: string): Promise<Resume | undefined> {
    const resume = this.resumes.get(id);
    if (!resume) return undefined;
    const updated = { ...resume, analysisStatus: status };
    this.resumes.set(id, updated);
    return updated;
  }

  async createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult> {
    const id = this.currentAnalysisId++;
    const analysis: AnalysisResult = { 
      id,
      resumeId: result.resumeId,
      overallScore: result.overallScore,
      grammarScore: result.grammarScore,
      formattingScore: result.formattingScore,
      atsScore: result.atsScore,
      careerImpactScore: result.careerImpactScore,
      keywordMatchRate: result.keywordMatchRate || 0,
      grammarIssues: (result.grammarIssues as any) || [],
      formattingIssues: (result.formattingIssues as any) || [],
      atsIssues: (result.atsIssues as any) || [],
      careerImpactIssues: (result.careerImpactIssues as any) || [],
      recommendations: (result.recommendations as any) || [],
      suggestedKeywords: (result.suggestedKeywords as any) || [],
      createdAt: new Date()
    };
    this.analysisResults.set(id, analysis);
    return analysis;
  }

  async getAnalysisResult(resumeId: number): Promise<AnalysisResult | undefined> {
    return Array.from(this.analysisResults.values()).find(
      result => result.resumeId === resumeId
    );
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = this.currentPaymentId++;
    const payment: Payment = { 
      id,
      resumeId: insertPayment.resumeId,
      userId: insertPayment.userId || null,
      stripePaymentIntentId: insertPayment.stripePaymentIntentId,
      amount: insertPayment.amount,
      status: insertPayment.status,
      createdAt: new Date()
    };
    this.payments.set(id, payment);
    return payment;
  }

  async getPayment(resumeId: number): Promise<Payment | undefined> {
    return Array.from(this.payments.values()).find(
      payment => payment.resumeId === resumeId
    );
  }

  async updatePaymentStatus(id: number, status: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;
    const updated = { ...payment, status };
    this.payments.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
