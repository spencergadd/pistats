import os from "os";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const CPU_SAMPLE_MS = 500;

function readCpuTimes() {
  return os.cpus().map(({ times }) => ({
    idle: times.idle,
    total: Object.values(times).reduce((acc, tv) => acc + tv, 0),
  }));
}

// The OS only reports totals since boot, so compare two readings.
async function getCpuUsage() {
  const before = readCpuTimes();
  await new Promise((resolve) => setTimeout(resolve, CPU_SAMPLE_MS));
  return readCpuTimes().map((after, i) => {
    const total = after.total - before[i].total;
    const idle = after.idle - before[i].idle;
    return (total > 0 ? 100 * (1 - idle / total) : 0).toFixed(1);
  });
}

async function getCpuTemp() {
  const { stdout } = await execAsync("vcgencmd measure_temp");
  // in celsius! OBVIOUSLY!
  return parseFloat(stdout.replace("temp=", "").replace("'C", ""));
}

function bytesToGB(bytes: number) {
  return (bytes / (1024 * 1024 * 1024)).toFixed(2);
}

function getUptime() {
  const uptimeSeconds = os.uptime();
  const hours = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60); 
  return `${hours}h ${minutes}m ${seconds}s`;
}

function getLoadAverage() {
  const load = os.loadavg();
  return {
    '1min': load[0].toFixed(2),
    '5min': load[1].toFixed(2),
    '15min': load[2].toFixed(2),
  };
}

// function getNetworkInterfaces() {
//   const interfaces = os.networkInterfaces();
//   const formattedInterfaces = Object.keys(interfaces).map((iface) => {
//     return interfaces[iface]
//       .filter((details) => details.family === 'IPv4')
//       .map((details) => ({
//         name: iface,
//         address: details.address,
//         mac: details.mac,
//         internal: details.internal,
//       }));
//   }).flat();
//   return formattedInterfaces;
// }

async function getDiskUsage() {
  const { stdout } = await execAsync("df -h /");
  const lines = stdout.trim().split("\n");
  const diskInfo = lines[1].split(/\s+/); // Get the second line (disk stats)
  return {
    filesystem: diskInfo[0],
    size: diskInfo[1],
    used: diskInfo[2],
    available: diskInfo[3],
    usagePercent: diskInfo[4],
    mountPoint: diskInfo[5],
  };
}

function getCpuInfo() {
  const cpus = os.cpus();
  return {
    model: cpus[0].model,
    cores: cpus.length,
    speed: cpus[0].speed, // in MHz
  };
}

function getOSInfo() {
  return {
    platform: os.platform(),  // e.g., 'linux'
    release: os.release(),    // OS version
    arch: os.arch(),          // e.g., 'arm', 'x64'
    hostname: os.hostname(),  // Device hostname
  };
}

export async function getSystemDetails() {
  const cpuUsage = await getCpuUsage();
  const cpuTemp = await getCpuTemp();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  const diskUsage = await getDiskUsage();
  const uptime = getUptime();
  const loadAverage = getLoadAverage();
  // const networkInterfaces = getNetworkInterfaces();
  const cpuInfo = getCpuInfo();
  const osInfo = getOSInfo();

  return {
    cpuTemp,
    cpuUsage,
    memoryUsage: {
      total: parseFloat(bytesToGB(totalMem)),
      used: parseFloat(bytesToGB(usedMem)),
      free: parseFloat(bytesToGB(freeMem)),
    },
    diskUsage,
    uptime,
    loadAverage,
    // networkInterfaces,
    cpuInfo,
    osInfo,
  };
}