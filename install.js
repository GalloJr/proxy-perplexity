import { fileURLToPath } from "url";
import path from "path";
import { Service } from "node-windows";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const packageJson = require("./package.json");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
  name: packageJson.name,
  description: packageJson.description,
};

// caminho absoluto para o seu index.js
const scriptPath = path.join(__dirname, "index.js");

// cria o serviço
const svc = new Service({
  ...config,
  script: scriptPath,
  workingDirectory: __dirname,
  nodeOptions: [
    // exemplo: habilitar inspeção de rede se quiser
    //"--experimental-network-inspection"
  ]
});

// log básico
svc.on("install", () => {
  console.log(`Serviço ${config.name} instalado.`);
  svc.start();
});

svc.on("alreadyinstalled", () => {
  console.log("Serviço já instalado.");
});

svc.on("start", () => {
  console.log(`Serviço ${config.name} iniciado.`);
});

svc.on("error", (err) => {
  console.error("Erro no serviço:", err);
});

// instala o serviço
svc.install();
