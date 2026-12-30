# Stage 1: Build React + Vite Frontend
FROM node:22-alpine AS frontend-build
WORKDIR /app/FrontEnd
COPY FrontEnd/package*.json ./
RUN npm install
COPY FrontEnd/ ./
RUN npm run build

# Stage 2: Build ASP.NET Core 9.0 Backend
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS backend-build
WORKDIR /src/BackEnd
COPY BackEnd/*.csproj ./
RUN dotnet restore
COPY BackEnd/ ./
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# Copy built React app into ASP.NET Core wwwroot
COPY --from=frontend-build /app/FrontEnd/dist /app/publish/wwwroot

# Stage 3: Minimal Runtime Image
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app
COPY --from=backend-build /app/publish ./
ENV ASPNETCORE_URLS=http://0.0.0.0:8080
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "GowthamCandy.Api.dll"]
