import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

/**
 * CountUp Component - Animated number counter
 * Smoothly animates from 0 to target value
 * 
 * @param {number} end - Target number to count to
 * @param {number} duration - Animation duration in ms (default: 2000)
 * @param {string} className - Additional CSS classes
 * @param {string} suffix - Optional suffix (e.g., '%', 'K')
 * @param {number} decimals - Number of decimal places (default: 0)
 */
const CountUp = ({ 
  end, 
  duration = 2000, 
  className = '', 
  suffix = '',
  decimals = 0,
  start = 0
}) => {
  const [count, setCount] = useState(start);
  
  useEffect(() => {
    let startValue = start;
    const increment = (end - start) / (duration / 16); // 60fps
    
    const timer = setInterval(() => {
      startValue += increment;
      
      if ((increment > 0 && startValue >= end) || (increment < 0 && startValue <= end)) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(startValue);
      }
    }, 16);
    
    return () => clearInterval(timer);
  }, [end, duration, start]);
  
  const formattedCount = decimals > 0 
    ? count.toFixed(decimals) 
    : Math.floor(count);
  
  return (
    <span className={`animate-count-up ${className}`}>
      {formattedCount}{suffix}
    </span>
  );
};

CountUp.propTypes = {
  end: PropTypes.number.isRequired,
  duration: PropTypes.number,
  className: PropTypes.string,
  suffix: PropTypes.string,
  decimals: PropTypes.number,
  start: PropTypes.number,
};

export default CountUp;
