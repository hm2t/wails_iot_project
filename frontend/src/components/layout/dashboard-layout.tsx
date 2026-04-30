import { Sidebar } from './sidebar'
import { Header } from './header'

interface DashboardLayoutProps {
  children: React.ReactNode
  mqttModalOpen?: boolean
  onMqttModalChange?: (open: boolean) => void
}

export function DashboardLayout({ children, mqttModalOpen, onMqttModalChange }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header mqttModalOpen={mqttModalOpen} onMqttModalChange={onMqttModalChange} />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
