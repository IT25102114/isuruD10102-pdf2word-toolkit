import React, { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ToolsGrid from './components/ToolsGrid';
import ToolModal from './components/ToolModal';
import Footer from './components/Footer';
import { PDFTool } from './types';

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<PDFTool | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleToolSelect = (tool: PDFTool) => {
    setSelectedTool(tool);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedTool(null);
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <Header mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      
      <main>
        <Hero />
        <ToolsGrid onToolSelect={handleToolSelect} />
      </main>

      <Footer />

      <ToolModal
        tool={selectedTool}
        isOpen={isModalOpen}
        onClose={handleModalClose}
      />
    </div>
  );
}

export default App;