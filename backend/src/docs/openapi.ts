import path from "path";
import swaggerJSDoc from "swagger-jsdoc";

const docsPort = process.env.PORT ?? "5000";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Smart Leads Dashboard API",
      version: "1.0.0",
      description: "Production API for Smart Leads Dashboard"
    },
    servers: [
      {
        url: `http://localhost:${docsPort}/api/v1`
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        ApiSuccess: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
            data: { nullable: true },
            meta: { nullable: true }
          }
        },
        ApiError: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
            errors: { nullable: true }
          }
        },
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            role: { type: "string", enum: ["admin", "sales"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          },
          required: ["_id", "name", "email", "role", "createdAt", "updatedAt"]
        },
        Lead: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            status: { type: "string", enum: ["New", "Contacted", "Qualified", "Lost"] },
            source: { type: "string", enum: ["Website", "Instagram", "Referral"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          },
          required: ["_id", "name", "email", "status", "source", "createdAt", "updatedAt"]
        }
      }
    }
  },
  apis: [
    path.resolve(process.cwd(), "src/routes/*.ts"),
    path.resolve(process.cwd(), "dist/routes/*.js"),
    path.resolve(__dirname, "../routes/*.ts"),
    path.resolve(__dirname, "../routes/*.js")
  ]
};

export const openApiDocument = swaggerJSDoc(options);
