/**
 * Logger utility for handling AI service errors
 * Provides detailed console logs for admins and user-friendly alerts
 */

export interface AIError {
  service: string;
  operation: string;
  error: Error;
  resumeId?: number;
  timestamp: Date;
  userId?: number;
}

export interface LoggerConfig {
  isProduction: boolean;
  enableConsoleLogging: boolean;
  enableUserAlerts: boolean;
}

class Logger {
  private config: LoggerConfig;

  constructor(config: LoggerConfig = {
    isProduction: process.env.NODE_ENV === 'production',
    enableConsoleLogging: true,
    enableUserAlerts: true
  }) {
    this.config = config;
  }

  /**
   * Log AI service failures with admin console details and user-friendly messages
   */
  logAIError(aiError: AIError): { adminLog: string; userMessage: string } {
    const { service, operation, error, resumeId, timestamp, userId } = aiError;
    
    // Admin console log with full technical details
    const adminLog = `[AI ERROR] ${timestamp.toISOString()}
Service: ${service}
Operation: ${operation}
Resume ID: ${resumeId || 'N/A'}
User ID: ${userId || 'N/A'}
Error: ${error.name}: ${error.message}
Stack: ${error.stack || 'No stack trace'}
Request Details: ${this.getRequestContext()}`;

    // User-friendly message without technical details
    const userMessage = this.getUserFriendlyMessage(service, operation);

    // Log to console for admin monitoring
    if (this.config.enableConsoleLogging) {
      console.error(adminLog);
      
      // Also log in structured format for monitoring tools
      console.error('AI_SERVICE_ERROR', {
        service,
        operation,
        resumeId,
        userId,
        error: error.message,
        timestamp: timestamp.toISOString()
      });
    }

    return { adminLog, userMessage };
  }

  /**
   * Generate user-friendly error messages based on service and operation
   */
  private getUserFriendlyMessage(service: string, operation: string): string {
    const messages = {
      'gemini': {
        'grammar': 'Unable to check grammar right now. Please try again in a moment.',
        'formatting': 'Formatting analysis is temporarily unavailable. Your resume is still being processed.',
        'ats': 'ATS keyword analysis is taking longer than expected. Please wait a moment.',
        'career': 'Career impact scoring is temporarily delayed. Analysis will complete shortly.',
        'improve': 'Resume improvement generation is currently unavailable. Please try again.',
        'default': 'AI analysis is temporarily unavailable. Please try uploading again.'
      },
      'openai': {
        'default': 'Resume analysis service is temporarily busy. Please try again in a few minutes.'
      },
      'fileParser': {
        'pdf': 'Unable to read your PDF file. Please ensure it\'s not password protected and try again.',
        'docx': 'Having trouble reading your Word document. Please save it in a newer format and try again.',
        'default': 'Unable to process your file. Please check the format and try again.'
      },
      'default': 'Our analysis service is temporarily unavailable. Please try again in a few minutes.'
    };

    const serviceMessages = messages[service as keyof typeof messages];
    if (serviceMessages && typeof serviceMessages === 'object') {
      return serviceMessages[operation as keyof typeof serviceMessages] || serviceMessages['default'] || messages.default;
    }
    
    return messages.default;
  }

  /**
   * Get additional request context for debugging
   */
  private getRequestContext(): string {
    try {
      return JSON.stringify({
        nodeEnv: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
        memoryUsage: process.memoryUsage(),
        uptime: process.uptime()
      });
    } catch {
      return 'Context unavailable';
    }
  }

  /**
   * Log successful AI operations for monitoring
   */
  logAISuccess(service: string, operation: string, resumeId?: number, duration?: number): void {
    if (this.config.enableConsoleLogging) {
      console.log(`[AI SUCCESS] ${service}.${operation} - Resume ${resumeId} - ${duration}ms`);
    }
  }

  /**
   * Create a middleware function for Express error handling
   */
  createErrorMiddleware() {
    return (error: Error, req: any, res: any, next: any) => {
      if (error.message.includes('AI') || error.message.includes('Gemini') || error.message.includes('OpenAI')) {
        const aiError: AIError = {
          service: this.detectService(error.message),
          operation: this.detectOperation(req.path),
          error,
          resumeId: req.body?.resumeId || req.params?.id,
          timestamp: new Date(),
          userId: req.user?.id
        };

        const { userMessage } = this.logAIError(aiError);
        
        res.status(503).json({
          error: true,
          message: userMessage,
          code: 'AI_SERVICE_UNAVAILABLE'
        });
      } else {
        next(error);
      }
    };
  }

  /**
   * Detect which AI service failed from error message
   */
  private detectService(errorMessage: string): string {
    if (errorMessage.toLowerCase().includes('gemini')) return 'gemini';
    if (errorMessage.toLowerCase().includes('openai')) return 'openai';
    if (errorMessage.toLowerCase().includes('pdf') || errorMessage.toLowerCase().includes('docx')) return 'fileParser';
    return 'unknown';
  }

  /**
   * Detect operation type from request path
   */
  private detectOperation(path: string): string {
    if (path.includes('grammar')) return 'grammar';
    if (path.includes('formatting')) return 'formatting';
    if (path.includes('ats')) return 'ats';
    if (path.includes('career')) return 'career';
    if (path.includes('improve')) return 'improve';
    if (path.includes('upload')) return 'parse';
    return 'analysis';
  }
}

// Export singleton instance
export const logger = new Logger();

// Export helper function for quick AI error logging
export function logAIError(service: string, operation: string, error: Error, resumeId?: number): { adminLog: string; userMessage: string } {
  return logger.logAIError({
    service,
    operation,
    error,
    resumeId,
    timestamp: new Date()
  });
}

// Export helper function for success logging
export function logAISuccess(service: string, operation: string, resumeId?: number, duration?: number): void {
  logger.logAISuccess(service, operation, resumeId, duration);
}