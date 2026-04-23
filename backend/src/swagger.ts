import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nova Médica API',
      version: '1.0.0',
      description: 'API pour système médical avec authentification JWT, RBAC et gestion des patients',
      contact: {
        name: 'Support',
        email: 'support@novamedica.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Développement',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [
    './src/routes/*.ts',
    './src/app.ts',
    './src/swagger-routes.ts',
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
