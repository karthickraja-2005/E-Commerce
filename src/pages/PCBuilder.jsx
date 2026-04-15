import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Maximize, HardDrive, Zap, Fan, Monitor, AlertTriangle, CheckCircle, Smartphone } from 'lucide-react';
import { Button } from '../components/Button';

export default function PCBuilder() {
  const steps = [
    { id: 'cpu', name: 'Processor', icon: Cpu, options: [{id: 1, name: 'AMD Ryzen 9 7950X', price: 699}, {id: 2, name: 'Intel Core i9-13900K', price: 589}] },
    { id: 'gpu', name: 'Graphics', icon: Monitor, options: [{id: 3, name: 'RTX 4090 24GB', price: 1599}, {id: 4, name: 'RX 7900 XTX 24GB', price: 999}] },
    { id: 'ram', name: 'Memory', icon: HardDrive, options: [{id: 5, name: '32GB DDR5 6000MHz', price: 150}, {id: 6, name: '64GB DDR5 5600MHz', price: 280}] },
    { id: 'storage', name: 'Storage', icon: Zap, options: [{id: 7, name: '2TB NVMe M.2 Gen4', price: 180}, {id: 8, name: '4TB NVMe M.2 Gen4', price: 340}] },
    { id: 'cooler', name: 'Cooling', icon: Fan, options: [{id: 9, name: '360mm AIO Liquid Cooler', price: 199}, {id: 10, name: 'High-end Air Cooler', price: 110}] },
    { id: 'mobo', name: 'Motherboard', icon: Maximize, options: [{id: 11, name: 'X670E Hero (For AMD)', price: 699, requires: 'AMD'}, {id: 12, name: 'Z790 Hero (For Intel)', price: 629, requires: 'Intel'}] },
  ];

  const [selectedParts, setSelectedParts] = useState({});
  const [activeStep, setActiveStep] = useState(0);

  const selectPart = (stepId, part) => {
    setSelectedParts(prev => ({ ...prev, [stepId]: part }));
    if (activeStep < steps.length - 1) {
      setTimeout(() => setActiveStep(prev => prev + 1), 400); // Auto advance
    }
  };

  const totalPrice = Object.values(selectedParts).reduce((sum, part) => sum + part.price, 0);
  const progressPercent = (Object.keys(selectedParts).length / steps.length) * 100;

  // Simple compatibility check
  const hasCompatibilityIssue = () => {
    const cpu = selectedParts['cpu'];
    const mobo = selectedParts['mobo'];
    if (cpu && mobo && mobo.requires) {
      if (cpu.name.includes(mobo.requires)) return false;
      return true;
    }
    return false;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-serif text-white mb-4">Custom PC Builder</h1>
        <p className="text-gray-400 max-w-2xl">Configure your ultimate setup. Our compatibility engine ensures all selected parts work flawlessly together.</p>
      </div>

      {hasCompatibilityIssue() && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/50 rounded-sm p-4 mb-8 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-red-500 font-semibold mb-1">Compatibility Issue Detected</h4>
            <p className="text-red-400/80 text-sm">The selected Motherboard is not compatible with the selected CPU architecture. Please review your choices.</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Main Builder Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Bar */}
          <div className="glass-panel p-4 rounded-sm mb-6">
            <div className="flex justify-between text-xs text-gray-400 mb-2 font-medium tracking-wider">
              <span>BUILD PROGRESS</span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full bg-[#1A233A] h-2 rounded-full overflow-hidden">
              <motion.div 
                className="bg-primary h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Stepper */}
          <div className="space-y-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isSelected = selectedParts[step.id];
              const isActive = index === activeStep;
              
              return (
                <div key={step.id} className={`glass-panel rounded-sm border transition-all duration-300 ${isActive ? 'border-primary shadow-[0_0_15px_rgba(255,69,0,0.15)] bg-white/5' : 'border-white/5 hover:border-white/10'}`}>
                  <button 
                    onClick={() => setActiveStep(index)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-sm flex items-center justify-center transition-colors ${isSelected ? 'bg-primary/20 text-primary' : 'bg-[#1A233A] text-gray-400'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className={`font-semibold text-sm tracking-wider uppercase ${isActive ? 'text-white' : 'text-gray-300'}`}>{step.name}</h3>
                        {isSelected && <p className="text-sm text-gray-400 mt-1">{isSelected.name}</p>}
                      </div>
                    </div>
                    {isSelected ? (
                      <div className="flex items-center gap-6">
                        <span className="font-bold text-white">${isSelected.price}</span>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    ) : (
                      <span className="text-primary text-sm font-medium tracking-wider cursor-pointer hover:underline">SELECT +</span>
                    )}
                  </button>

                  {/* Options Dropdown */}
                  {isActive && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="border-t border-white/5 px-6 py-4 space-y-3 bg-[#0B0F1A]/50"
                    >
                      {step.options.map(opt => (
                        <div 
                          key={opt.id} 
                          onClick={() => selectPart(step.id, opt)}
                          className={`flex justify-between items-center p-4 rounded-sm cursor-pointer border transition-all ${
                            selectedParts[step.id]?.id === opt.id ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <span className="text-gray-200">{opt.name}</span>
                          <span className="text-white font-semibold">${opt.price}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Summary */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-6 rounded-sm sticky top-24 border-t-2 border-t-primary">
            <h3 className="text-xl font-serif text-white mb-6">Build Summary</h3>
            
            <div className="space-y-4 mb-8 min-h-[200px]">
              {Object.keys(selectedParts).length === 0 ? (
                <div className="text-center text-gray-500 py-10">
                  <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Your build is empty.<br/>Select components to start.</p>
                </div>
              ) : (
                steps.map(step => {
                  const part = selectedParts[step.id];
                  if (!part) return null;
                  return (
                    <div key={step.id} className="flex justify-between text-sm">
                      <span className="text-gray-400">{step.name}</span>
                      <span className="text-gray-200">${part.price}</span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-white/10 pt-4 mb-8">
              <div className="flex justify-between items-end">
                <span className="text-gray-400">Total</span>
                <span className="text-3xl font-bold text-white">${totalPrice}</span>
              </div>
            </div>

            <Button 
              size="lg" 
              className="w-full" 
              disabled={Object.keys(selectedParts).length < steps.length || hasCompatibilityIssue()}
            >
              ADD TO CART
            </Button>
            <p className="text-center text-xs text-gray-500 mt-4">Estimated assembly time: 2-3 business days based on current stock.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
