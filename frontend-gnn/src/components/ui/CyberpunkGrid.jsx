import PropTypes from 'prop-types';

/**
 * CyberpunkGrid Component - Animated grid background
 * Creates a cyberpunk-style grid pattern with scroll animation
 * Only visible in dark mode
 * 
 * @param {boolean} use3D - Use 3D perspective effect (default: false)
 */
const CyberpunkGrid = ({ use3D = false }) => {
    if (use3D) {
        return <div className="cyberpunk-grid-3d" aria-hidden="true" />;
    }

    return <div className="cyberpunk-grid" aria-hidden="true" />;
};

CyberpunkGrid.propTypes = {
    use3D: PropTypes.bool,
};

export default CyberpunkGrid;
