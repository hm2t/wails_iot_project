import { useTheme } from '@/hooks/use-theme'
import { Button } from '@/components/ui/button'

function App() {
    const { isDark, toggle } = useTheme()

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4">
            <h1 className="text-3xl font-bold">Hello World</h1>
            <Button variant="outline" onClick={toggle}>
                {isDark ? '☀️ 切换亮色' : '🌙 切换暗色'}
            </Button>
        </div>
    )
}

export default App
