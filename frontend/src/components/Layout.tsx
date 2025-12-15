import type { ReactNode } from 'react'
import Navigation from './Navigation'
import './Layout.css'

interface LayoutProps {
    children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
    return (
        <div className="layout">
            <Navigation />
            <main className="layout-content">
                {children}
            </main>
        </div>
    )
}

export default Layout
