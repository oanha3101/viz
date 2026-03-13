import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import AnimatedNodesLight from '../ui/AnimatedNodesLight';
import AnimatedNodesDark from '../ui/AnimatedNodesDark';
import useStore from '../../store/useStore';
import useThemeStyles from '../../hooks/useThemeStyles';

const AppLayout = ({ children }) => {
    const { theme } = useStore();
    const { c, isDark } = useThemeStyles();

    return (
        <div className={`min-h-screen transition-colors duration-300 ${c.bg}`}>
            {/* Light Mode: Animated Nodes Background */}
            {!isDark && <AnimatedNodesLight />}

            {/* Dark Mode: Neon Animated Nodes Background */}
            {isDark && <AnimatedNodesDark />}

            <Sidebar />

            {/* Main Content - offset by sidebar width */}
            <main className="ml-64 min-h-screen relative z-10">
                <div className="p-8">
                    {children || <Outlet />}
                </div>
            </main>
        </div>
    );
};

export default AppLayout;
