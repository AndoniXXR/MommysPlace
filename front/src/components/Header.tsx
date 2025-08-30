'use client'

import { useState } from 'react'

interface HeaderProps {
  isMenuOpen: boolean
  setIsMenuOpen: (isOpen: boolean) => void
}

export default function Header({ isMenuOpen, setIsMenuOpen }: HeaderProps) {
  const [selectedLanguage, setSelectedLanguage] = useState('inglés')

  const languages = ['inglés', 'español', 'français', 'deutsch', 'italiano']

  return (
    <header className="relative backdrop-blur-md bg-dark-bg/50 border-b border-dark-hover">
      <div className={`transition-all duration-500 ease-in-out ${isMenuOpen ? 'blur-sm ml-80' : ''}`}>
        <div className="flex items-center justify-between p-6">
          {/* Hamburger Menu */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 hover:bg-dark-hover transition-all duration-200 group"
          >
            <div className="w-6 h-6 flex flex-col justify-center space-y-1.5">
              <div className="w-full h-0.5 bg-text-primary group-hover:bg-brand-blue transition-colors duration-200"></div>
              <div className="w-full h-0.5 bg-text-primary group-hover:bg-brand-blue transition-colors duration-200"></div>
              <div className="w-full h-0.5 bg-text-primary group-hover:bg-brand-blue transition-colors duration-200"></div>
            </div>
          </button>

          {/* Language Selector */}
          <div className="relative">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-dark-card border border-dark-hover px-4 py-2.5 pr-10 text-text-primary font-light focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue/50 appearance-none cursor-pointer transition-all duration-200 hover:bg-dark-hover"
            >
              {languages.map((lang) => (
                <option key={lang} value={lang} className="bg-dark-card text-text-primary">
                  {lang}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
        
      </div>
    </header>
  )
}