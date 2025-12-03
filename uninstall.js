require("dotenv").config();
 
const { exec } = require("child_process");
const Service = require("node-windows").Service;
const path = require("path");
const packageJson = require("./package.json");
 
const config = {
  name: packageJson.name,
  description: packageJson.description,
};
 
console.log(`Desinstalando o serviço ${config.name}`);
 
const serviceName = `${config.name.replace(/[\s-]/g, '').toLowerCase()}.exe`;
 
async function checkStopped(tempoMaximoEmSegundos) {
  return await new Promise((result, reject) => {
    const intervaloDeVerificacao = 1000; // Intervalo de 1 segundo (1000 ms)
    const tempoMaximoEmMilissegundos = tempoMaximoEmSegundos * 1000;
    const horaDeTermino = Date.now() + tempoMaximoEmMilissegundos;
 
    function checkStatus() {
      const comandoStatus = `sc queryex ${serviceName}`;
 
      exec(comandoStatus, (erroStatus, stdoutStatus, stderrStatus) => {
        if (erroStatus) {
          reject(`Erro ao verificar o status: ${erroStatus}`);
        }
 
        if (stdoutStatus.includes("STATE              : 1  STOPPED")) {
          result(`O serviço ${serviceName} parou.`);
        }
 
        if (Date.now() < horaDeTermino) {
          setTimeout(checkStatus, intervaloDeVerificacao);
        } else {
          reject(
            `Tempo máximo de verificação (${tempoMaximoEmSegundos} segundos) atingido.`
          );
        }
      });
    }
 
    checkStatus();
  });
}
 
async function stopService() {
  return new Promise((resolve, reject) => {
    // Verificar se o serviço existe
    const comandoVerificacao = `sc query ${serviceName}`;
 
    exec(comandoVerificacao, async (erro, stdout, stderr) => {
      if (erro) {
        reject(`O serviço ${serviceName} não existe.`);
        return;
      }
 
      // Verificar se o resultado contém informações sobre o serviço
      if (stdout.includes("SERVICE_NAME")) {
        // O serviço existe, agora verificamos o status
        const comandoStatus = `sc queryex ${serviceName}`;
 
        exec(comandoStatus, async (erroStatus, stdoutStatus, stderrStatus) => {
          if (erroStatus) {
            reject(erroStatus);
            return;
          }
 
          // Verificar se o status inclui "RUNNING"
          if (stdoutStatus.includes("STATE              : 4  RUNNING")) {
            // O serviço está rodando, agora vamos pará-lo
            const comandoParar = `sc stop ${serviceName}`;
 
            exec(comandoParar, async (erroParar, stdoutParar, stderrParar) => {
              if (erroParar) {
                reject(erroParar);
                return;
              }
 
              await checkStopped(60);
 
              resolve(`O serviço ${serviceName} foi parado com sucesso.`);
            });
          } else {
            resolve(`O serviço ${serviceName} não está rodando.`);
          }
        });
      } else {
        resolve(`O serviço ${serviceName} não foi encontrado.`);
      }
    });
  });
}
 
const svc = new Service({
  ...config,
  script: path.join(__dirname, packageJson.main)
});
 
svc.on("uninstall", function () {
  console.log("\x1b[32m%s\x1b[0m", `Serivço foi desinstalado com sucesso`);
});
 
stopService(serviceName)
  .then(async (mensagem) => {
    console.log(mensagem);
    svc.uninstall();
  })
  .catch((erro) => {
    console.error(`Ocorreu um erro: ${erro}`);
  });