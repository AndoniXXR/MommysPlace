'use client'

import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
}

export default function InstallPWA() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [showManualInstructions, setShowManualInstructions] = useState(false)

  useEffect(() => {
    // Check if app is already installed
    const checkIfInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches
      const isInWebAppiOS = (window.navigator as any).standalone === true
      setIsInstalled(isStandalone || isInWebAppiOS)
    }

    checkIfInstalled()

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      // Only prevent default and store if we plan to use it
      // Don't prevent default unnecessarily to avoid console warnings
      setInstallPrompt(e)
    }

    // Listen for the appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!installPrompt) {
      setShowManualInstructions(true)
      return
    }

    try {
      // Prevent the default behavior now that we're going to use it
      installPrompt.preventDefault()
      
      // Show the install prompt
      await installPrompt.prompt()
      
      // Wait for the user to respond to the prompt
      const { outcome } = await installPrompt.userChoice
      
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt')
      } else {
        console.log('User dismissed the install prompt')
      }
      
      // Clear the saved prompt since it can only be used once
      setInstallPrompt(null)
    } catch (error) {
      console.error('Error during installation:', error)
      setShowManualInstructions(true)
    }
  }

  const getManualInstructions = () => {
    const userAgent = navigator.userAgent
    const isIOS = /iPad|iPhone|iPod/.test(userAgent)
    const isAndroid = /Android/.test(userAgent)
    const isChrome = /Chrome/.test(userAgent) && !/Edge/.test(userAgent)
    const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent)

    if (isIOS && isSafari) {
      return {
        title: 'Install on iOS Safari',
        steps: [
          'Tap the Share button at the bottom of the screen',
          'Scroll down and tap "Add to Home Screen"',
          'Tap "Add" in the top-right corner',
          'The app will appear on your home screen'
        ]
      }
    }

    if (isAndroid && isChrome) {
      return {
        title: 'Install on Android Chrome',
        steps: [
          'Tap the three-dot menu in the top-right corner',
          'Select "Add to Home screen" or "Install app"',
          'Tap "Add" or "Install" in the popup',
          'The app will appear on your home screen'
        ]
      }
    }

    if (isChrome) {
      return {
        title: 'Install on Desktop Chrome',
        steps: [
          'Look for the install icon in the address bar',
          'Click the install icon or three-dot menu',
          'Select "Install Mommy\'s Place"',
          'The app will open in its own window'
        ]
      }
    }

    return {
      title: 'Install Instructions',
      steps: [
        'This browser may not support app installation',
        'Try using Chrome, Edge, or Safari for the best experience',
        'Look for "Add to Home Screen" or "Install" options in your browser menu',
        'The app will then be available from your device\'s home screen or app menu'
      ]
    }
  }

  if (isInstalled) {
    return (
      <div className="flex items-center px-4 py-3 text-green-400 bg-dark-hover/50 rounded-lg">
        <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        App Installed
      </div>
    )
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="flex items-center px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200 w-full text-left"
      >
        <svg className="w-5 h-5 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Install App
      </button>

      {showManualInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-dark-card border border-dark-hover rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-text-primary">
                {getManualInstructions().title}
              </h3>
              <button
                onClick={() => setShowManualInstructions(false)}
                className="w-8 h-8 flex items-center justify-center hover:bg-dark-hover rounded transition-colors"
              >
                <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-3">
              {getManualInstructions().steps.map((step, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {index + 1}
                  </span>
                  <p className="text-text-secondary text-sm leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowManualInstructions(false)}
                className="px-4 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}