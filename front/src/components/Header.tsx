'use client'

interface HeaderProps {
  isMenuOpen: boolean
  setIsMenuOpen: (isOpen: boolean) => void
}

export default function Header({ isMenuOpen, setIsMenuOpen }: HeaderProps) {

  return (
    <header className="relative backdrop-blur-md bg-dark-bg/50 border-b border-dark-hover">
      <div className={`transition-all duration-500 ease-in-out ${isMenuOpen ? 'blur-sm ml-80' : ''}`}>
        <div className="flex items-center justify-start p-6">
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
        </div>
        
      </div>
    </header>
  )
}