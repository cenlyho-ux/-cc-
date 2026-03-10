import React, { useState, useEffect, useRef } from 'react';
import { Delete, Moon, Sun } from 'lucide-react';

export default function App() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (expression) {
      const res = evaluate(expression);
      setResult(res);
    } else {
      setResult('');
    }
    
    // Scroll to right
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [expression]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default behavior for some keys to avoid scrolling or other browser actions
      if (['Enter', 'Backspace', 'Escape', ' '].includes(e.key)) {
        e.preventDefault();
      }

      const keyMap: { [key: string]: string } = {
        '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
        '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
        '.': '.', '+': '+', '-': '-', '*': '×', '/': '÷',
        '(': '(', ')': ')',
        'Backspace': '⌫', 'Delete': 'C', 'Escape': 'C',
        'Enter': '=', '=': '='
      };

      const mappedKey = keyMap[e.key];
      if (mappedKey) {
        if (mappedKey === '=') {
           // Do nothing on enter/equals since it auto-evaluates
        } else {
           handlePress(mappedKey);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const evaluate = (expr: string) => {
    try {
      let sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/');
      // Remove trailing operators for evaluation
      sanitized = sanitized.replace(/[+\-*/.(]+$/, '');
      if (!sanitized) return '';
      
      const openParens = (sanitized.match(/\(/g) || []).length;
      const closeParens = (sanitized.match(/\)/g) || []).length;
      if (openParens > closeParens) {
          sanitized += ')'.repeat(openParens - closeParens);
      }

      // Only allow math chars
      if (!/^[0-9+\-*/.() ]+$/.test(sanitized)) return '';

      const evaluated = new Function(`return ${sanitized}`)();
      if (evaluated === undefined || Number.isNaN(evaluated) || !Number.isFinite(evaluated)) return '';
      
      // Format to avoid long decimals
      return String(Math.round(evaluated * 100000000) / 100000000);
    } catch (e) {
      return '';
    }
  };

  const handlePress = (key: string) => {
    if (key === 'C') {
      setExpression('');
      setResult('');
    } else if (key === '⌫') {
      setExpression((prev) => prev.slice(0, -1));
    } else {
      setExpression((prev) => prev + key);
    }
  };

  // Phone dialer / input method style layout (123 at top)
  const buttons = [
    ['C', '(', ')', '⌫'],
    ['1', '2', '3', '÷'],
    ['4', '5', '6', '×'],
    ['7', '8', '9', '-'],
    ['.', '0', '00', '+']
  ];

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 font-sans sm:p-8 transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-200'}`}>
      <div className={`w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[85vh] max-h-[850px] border-[8px] relative transition-colors duration-300 ${isDarkMode ? 'bg-gray-800 border-gray-950' : 'bg-gray-100 border-gray-800'}`}>
        
        {/* Top Speaker Notch (Decorative) */}
        <div className="absolute top-0 inset-x-0 h-6 flex justify-center z-10">
          <div className={`w-32 h-6 rounded-b-3xl transition-colors duration-300 ${isDarkMode ? 'bg-gray-950' : 'bg-gray-800'}`}></div>
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`absolute top-8 left-6 p-2 rounded-full z-10 transition-colors duration-300 ${isDarkMode ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Display Area */}
        <div className={`flex-1 flex flex-col justify-end p-6 rounded-t-[2rem] pt-20 transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
          <div 
            ref={displayRef}
            className="w-full overflow-x-auto whitespace-nowrap text-right no-scrollbar pb-2"
          >
            <span className={`text-5xl font-light tracking-tight transition-colors duration-300 ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
              {expression || '0'}
            </span>
          </div>
          <div className="h-12 flex items-end justify-end">
            <span className={`text-3xl font-medium transition-opacity duration-200 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`}>
              {result && expression !== result ? `= ${result}` : ''}
            </span>
          </div>
        </div>

        {/* Keypad Area */}
        <div className={`p-3 pb-8 transition-colors duration-300 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          <div className="grid grid-cols-4 gap-2.5">
            {buttons.flat().map((btn, i) => {
              const isOperator = ['÷', '×', '-', '+'].includes(btn);
              const isAction = ['C', '⌫', '(', ')'].includes(btn);
              
              let bgClass = isDarkMode 
                ? "bg-gray-700 shadow-sm hover:bg-gray-600 text-gray-100 active:bg-gray-500" 
                : "bg-white shadow-sm hover:bg-gray-50 text-gray-900 active:bg-gray-200";
                
              if (isOperator) {
                bgClass = isDarkMode
                  ? "bg-emerald-900/50 shadow-sm hover:bg-emerald-800/60 text-emerald-400 text-3xl font-normal active:bg-emerald-700/60"
                  : "bg-emerald-100 shadow-sm hover:bg-emerald-200 text-emerald-700 text-3xl font-normal active:bg-emerald-300";
              } else if (btn === 'C') {
                bgClass = isDarkMode
                  ? "bg-red-900/50 shadow-sm hover:bg-red-800/60 text-red-400 active:bg-red-700/60"
                  : "bg-red-100 shadow-sm hover:bg-red-200 text-red-600 active:bg-red-300";
              } else if (isAction) {
                bgClass = isDarkMode
                  ? "bg-gray-600 shadow-sm hover:bg-gray-500 text-gray-200 active:bg-gray-400"
                  : "bg-gray-200 shadow-sm hover:bg-gray-300 text-gray-800 active:bg-gray-400";
              }

              return (
                <button
                  key={i}
                  onClick={() => handlePress(btn)}
                  className={`h-16 rounded-2xl text-2xl flex items-center justify-center transition-all active:scale-95 ${bgClass}`}
                >
                  {btn === '⌫' ? <Delete size={26} strokeWidth={2.5} /> : btn}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
