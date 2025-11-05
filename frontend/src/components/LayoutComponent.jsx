import { Outlet } from 'react-router-dom';
import SidebarComponent from './SidebardComponent.jsx';

function Layout(){
    return (
        <div className="app-layout">
            <SidebarComponent />
            <main className="content">
                <Outlet />
            </main>
        </div>
    )
};

export default Layout;