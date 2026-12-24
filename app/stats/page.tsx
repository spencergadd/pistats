import { getSystemDetails } from "@/lib/system";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AutoRefresh } from "@/components/auto-refresh";

export const dynamic = "force-dynamic";

export default async function Home() {
  const systemInfo = await getSystemDetails();

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-2 text-foreground">Raspberry Pi</h1>
      <AutoRefresh updated={new Date().toLocaleTimeString("en-US")} />

      {/* System Information */}
      <Card className="w-full max-w-md mb-6">
        <CardHeader>
          <CardTitle>System Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {[
              ["Hostname", systemInfo.osInfo.hostname],
              ["Platform", systemInfo.osInfo.platform],
              ["Architecture", systemInfo.osInfo.arch],
              ["Uptime", systemInfo.uptime],
              ["CPU Model", systemInfo.cpuInfo.model],
              ["CPU Cores", `${systemInfo.cpuInfo.cores}`],
              ["CPU Speed", `${systemInfo.cpuInfo.speed} MHz`],
              ["CPU Temperature", `${systemInfo.cpuTemp.toFixed(1)}°C`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{label}:</span>
                <span className="text-foreground font-medium">{value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CPU Usage */}
      <Card className="w-full max-w-md mb-6">
        <CardHeader>
          <CardTitle>CPU Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {systemInfo.cpuUsage.map((usage, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Core {index}</span>
                <span>{usage}%</span>
              </div>
              <Progress value={parseFloat(usage)} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Load Average */}
      <Card className="w-full max-w-md mb-6">
        <CardHeader>
          <CardTitle>Load Average</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(systemInfo.loadAverage).map(([interval, load]) => (
            <div key={interval} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{interval}:</span>
              <span className="text-foreground font-medium">{load}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Memory Usage */}
      <Card className="w-full max-w-md mb-6">
        <CardHeader>
          <CardTitle>Memory Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Used</span>
            <span>{systemInfo.memoryUsage.used.toFixed(2)} / {systemInfo.memoryUsage.total.toFixed(2)} GB</span>
          </div>
          <Progress 
            value={(systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100} 
            className="h-2" 
          />
        </CardContent>
      </Card>

      {/* Disk Usage */}
      <Card className="w-full max-w-md mb-6">
        <CardHeader>
          <CardTitle>Disk Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Used</span>
            <span>{systemInfo.diskUsage.used} / {systemInfo.diskUsage.size}</span>
          </div>
          <Progress 
            value={parseFloat(systemInfo.diskUsage.usagePercent.replace("%", ""))} 
            className="h-2" 
          />
        </CardContent>
      </Card>

      {/* Network Interfaces
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Network Interfaces</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {systemInfo.networkInterfaces.map((iface, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{iface.name}</span>
                <span className="text-foreground font-medium">{iface.address}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>MAC:</span>
                <span>{iface.mac}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card> */}

    </main>
  );
}