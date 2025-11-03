FROM node:22-alpine
WORKDIR vasudhaiva_kutumbakam
COPY . .
RUN npm install --legacy-peer-deps
EXPOSE 5173
CMD ["npm", "run", "prod"]