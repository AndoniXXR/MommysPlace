'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import Navigation from '@/components/Navigation'

export default function LegalPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('terms')

  const sections = [
    { id: 'terms', title: 'Terms of Service', icon: 'document-text' },
    { id: 'privacy', title: 'Privacy Policy', icon: 'shield-check' },
    { id: 'cookies', title: 'Cookie Policy', icon: 'cog' },
    { id: 'disclaimer', title: 'Content Disclaimer', icon: 'exclamation-triangle' }
  ]

  const renderIcon = (iconName: string) => {
    const iconClass = "w-5 h-5"
    switch (iconName) {
      case 'document-text':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      case 'shield-check':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        )
      case 'cog':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          </svg>
        )
      case 'exclamation-triangle':
        return (
          <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        )
      default:
        return null
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'terms':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-text-primary">Terms of Service</h2>
              <p className="text-text-muted mb-6">Last updated: January 2025</p>
            </div>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Acceptance of Terms</h3>
              <p className="text-text-secondary leading-relaxed">
                By accessing and using Mommy's Place, you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Use License</h3>
              <div className="text-text-secondary leading-relaxed space-y-3">
                <p>Permission is granted to temporarily download one copy of the materials on Mommy's Place for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:</p>
                <ul className="list-disc list-inside space-y-2 pl-4">
                  <li>modify or copy the materials</li>
                  <li>use the materials for any commercial purpose or for any public display</li>
                  <li>attempt to reverse engineer any software contained on the website</li>
                  <li>remove any copyright or other proprietary notations from the materials</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">User Responsibilities</h3>
              <p className="text-text-secondary leading-relaxed">
                Users are responsible for ensuring their use of the service complies with all applicable laws and regulations in their jurisdiction. 
                Users must be of appropriate age to view the content available through our platform. We do not verify user age but expect users to comply with local age restrictions.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Content Disclaimer</h3>
              <p className="text-text-secondary leading-relaxed">
                Mommy's Place aggregates content from external sources and does not host, store, or control the content displayed. 
                We are not responsible for the accuracy, legality, or appropriateness of content from third-party sources.
              </p>
            </section>
          </div>
        )

      case 'privacy':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-text-primary">Privacy Policy</h2>
              <p className="text-text-muted mb-6">Last updated: January 2025</p>
            </div>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Information We Collect</h3>
              <p className="text-text-secondary leading-relaxed">
                Mommy's Place is designed with privacy in mind. We do not collect personal information, require user registration, or store user data. 
                Our service operates as a client-side application that fetches content from external sources on behalf of users.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">How We Use Information</h3>
              <div className="text-text-secondary leading-relaxed space-y-3">
                <p>The minimal data processing that occurs includes:</p>
                <ul className="list-disc list-inside space-y-2 pl-4">
                  <li>Processing search queries to fetch results from external APIs</li>
                  <li>Temporary caching of API responses for performance</li>
                  <li>Basic analytics for service improvement (anonymized)</li>
                </ul>
                <p>No personally identifiable information is collected or stored.</p>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Third-Party Services</h3>
              <p className="text-text-secondary leading-relaxed">
                Our service interacts with external content providers (image boards and galleries) to fetch content. 
                These third parties may have their own privacy policies and data collection practices. 
                We recommend reviewing their policies if you visit their sites directly.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Data Security</h3>
              <p className="text-text-secondary leading-relaxed">
                Since we don't collect or store personal data, there's minimal security risk. 
                All communications with external APIs are secured using HTTPS. 
                We do not maintain user accounts, profiles, or persistent data storage.
              </p>
            </section>
          </div>
        )

      case 'cookies':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-text-primary">Cookie Policy</h2>
              <p className="text-text-muted mb-6">Last updated: January 2025</p>
            </div>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">What Are Cookies</h3>
              <p className="text-text-secondary leading-relaxed">
                Cookies are small text files that are stored on your device when you visit a website. 
                They help websites remember information about your visit, which can make your next visit easier and the site more useful to you.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">How We Use Cookies</h3>
              <div className="text-text-secondary leading-relaxed space-y-3">
                <p>Mommy's Place uses minimal cookies for:</p>
                <ul className="list-disc list-inside space-y-2 pl-4">
                  <li>Remembering your preferred source selection</li>
                  <li>Maintaining search filters and preferences</li>
                  <li>Storing theme preferences (if implemented)</li>
                  <li>Basic performance analytics (anonymized)</li>
                </ul>
                <p>We do not use cookies for tracking, advertising, or collecting personal information.</p>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Managing Cookies</h3>
              <p className="text-text-secondary leading-relaxed">
                You can control and manage cookies in your browser settings. 
                You can delete existing cookies and prevent new ones from being set. 
                However, disabling cookies may affect the functionality and user experience of the site.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Third-Party Cookies</h3>
              <p className="text-text-secondary leading-relaxed">
                External content providers may set their own cookies when content is loaded from their services. 
                These cookies are governed by the respective third-party privacy policies and are not under our control.
              </p>
            </section>
          </div>
        )

      case 'disclaimer':
        return (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-semibold mb-6 text-text-primary">Content Disclaimer</h2>
              <p className="text-text-muted mb-6">Last updated: January 2025</p>
            </div>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Content Sources</h3>
              <p className="text-text-secondary leading-relaxed">
                Mommy's Place is a content aggregation service that fetches and displays content from various external image boards and galleries. 
                We do not host, upload, or store any of the images, videos, or other media content displayed on our platform.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Content Responsibility</h3>
              <div className="text-text-secondary leading-relaxed space-y-3">
                <p>We are not responsible for:</p>
                <ul className="list-disc list-inside space-y-2 pl-4">
                  <li>The accuracy, legality, or appropriateness of external content</li>
                  <li>Copyright infringement by original content uploaders</li>
                  <li>Content moderation on external platforms</li>
                  <li>Availability or reliability of external content sources</li>
                </ul>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Age Restrictions</h3>
              <p className="text-text-secondary leading-relaxed">
                This platform may display adult content sourced from external sites. 
                Users must be of legal age in their jurisdiction to view such content. 
                We provide content ratings and filters to help users control what they see, but ultimate responsibility lies with the user.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Reporting Issues</h3>
              <p className="text-text-secondary leading-relaxed">
                If you encounter problematic content, reports should be made directly to the original source platform. 
                Each external source has its own community guidelines and moderation systems. 
                We recommend using the content filters provided to avoid unwanted material.
              </p>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-medium text-text-primary">Service Availability</h3>
              <p className="text-text-secondary leading-relaxed">
                Our service depends on the availability of external APIs and content sources. 
                We cannot guarantee continuous availability and are not liable for service interruptions caused by external factors.
              </p>
            </section>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
      <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      {/* Content with blur effect when menu is open */}
      <div className={`transition-all duration-500 ease-in-out ${
        isMenuOpen ? 'blur-sm ml-80 pointer-events-none select-none' : ''
      }`}>
        <div className="container mx-auto px-6 py-8 max-w-6xl">
          {/* Title Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-semibold mb-4 text-text-primary tracking-tight">
              Legal Information
            </h1>
            <p className="text-text-secondary text-lg font-light">
              Terms, policies, and legal information for Mommy's Place
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-dark-card border border-dark-hover rounded-lg p-6 sticky top-8">
                <h3 className="text-lg font-medium mb-4 text-text-primary">Legal Documents</h3>
                <nav className="space-y-2">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center space-x-3 ${
                        activeSection === section.id
                          ? 'bg-dark-hover text-text-primary font-medium'
                          : 'text-text-secondary hover:text-text-primary hover:bg-dark-hover/50'
                      }`}
                    >
                      {renderIcon(section.icon)}
                      <span>{section.title}</span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="bg-dark-card border border-dark-hover rounded-lg p-8">
                {renderContent()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}