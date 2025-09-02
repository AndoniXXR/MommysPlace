'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import Navigation from '@/components/Navigation'

export default function FAQPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [openQuestions, setOpenQuestions] = useState<number[]>([])

  const toggleQuestion = (index: number) => {
    if (openQuestions.includes(index)) {
      setOpenQuestions(openQuestions.filter(i => i !== index))
    } else {
      setOpenQuestions([...openQuestions, index])
    }
  }

  const faqData = [
    {
      category: "General Questions",
      questions: [
        {
          question: "What is Mommy's Place?",
          answer: "Mommy's Place is a comprehensive gallery platform that aggregates content from various popular image boards and galleries, providing users with a unified interface to browse, search, and discover content from multiple sources."
        },
        {
          question: "Which sources are supported?",
          answer: "We currently support multiple popular sources including rule34.xxx, gelbooru.com, danbooru.donmai.us, e621.net, e926.net, safebooru.org, tbib.org, yande.re, and rule34.paheal.net. Each source has its own unique content and community."
        },
        {
          question: "Is Mommy's Place free to use?",
          answer: "Yes, Mommy's Place is completely free to use. You can search, browse, and view content from all supported sources without any subscription or payment required."
        },
        {
          question: "Do I need to create an account?",
          answer: "No account creation is required. You can use all features of Mommy's Place without registration. Simply visit the site and start browsing immediately."
        }
      ]
    },
    {
      category: "Search & Browse",
      questions: [
        {
          question: "How do I search for specific content?",
          answer: "Use the search bar at the top of the page. You can search using tags, keywords, or specific terms. Select your preferred source from the dropdown menu, then enter your search terms. You can also leave the search empty and click search to see recent posts from the selected source."
        },
        {
          question: "What are tags and how do I use them?",
          answer: "Tags are keywords that describe the content in images. You can search for multiple tags by separating them with spaces. For example: 'anime girl blue_hair' will search for content tagged with all three terms. Different sources may have different tag formats."
        },
        {
          question: "Can I filter search results?",
          answer: "Yes! On the search results page, you can use filters to refine your results by rating (Safe, General, Sensitive, Questionable, Explicit), score thresholds, and sort order (Recent, Score, Random). These filters help you find exactly what you're looking for."
        },
        {
          question: "How does the tag suggestion system work?",
          answer: "As you type in the search box, our system will suggest relevant tags based on the selected source. These suggestions are pulled from the actual databases and show the number of posts available for each tag, helping you discover popular and relevant content."
        }
      ]
    },
    {
      category: "Features & Navigation",
      questions: [
        {
          question: "What are the category cards on the homepage?",
          answer: "The category cards showcase popular and trending content from each source. Each source has curated categories like 'Top posts', 'Trending posts', 'Popular by page', and 'Best score' that help you quickly access high-quality content without manual searching."
        },
        {
          question: "How does the infinite scroll work?",
          answer: "As you scroll down on search results pages, more content will automatically load, allowing you to browse through hundreds of posts seamlessly. The system will continue loading more posts until all available results are shown."
        },
        {
          question: "Can I view full-size images?",
          answer: "Yes, click on any thumbnail to view the full-size image or video. The viewer supports various file formats including images (JPG, PNG, GIF) and videos (MP4, WebM). Navigation controls allow you to browse through related content."
        },
        {
          question: "What does 'Recent Posts' mean?",
          answer: "When you search without entering any tags, you'll be taken to a 'Recent Posts' view that shows the most recently uploaded content from your selected source, giving you a quick overview of what's new and trending."
        }
      ]
    },
    {
      category: "Technical & Troubleshooting",
      questions: [
        {
          question: "Why are some images not loading?",
          answer: "Image loading issues can occur due to source server maintenance, network connectivity, or CORS restrictions. Try refreshing the page or switching to a different source. Our system includes automatic fallbacks and proxying for problematic sources."
        },
        {
          question: "Which browsers are supported?",
          answer: "Mommy's Place works best on modern browsers including Chrome, Firefox, Safari, and Edge. We recommend using the latest version of your preferred browser for optimal performance and feature support."
        },
        {
          question: "Is the site mobile-friendly?",
          answer: "Yes, Mommy's Place is fully responsive and optimized for mobile devices. The interface adapts to different screen sizes, providing a smooth browsing experience on smartphones and tablets."
        },
        {
          question: "What should I do if search results are empty?",
          answer: "Empty results can happen if your search terms are too specific or if the source doesn't have matching content. Try using broader terms, checking your spelling, or switching to a different source. You can also browse the category cards for popular content."
        }
      ]
    },
    {
      category: "Content & Safety",
      questions: [
        {
          question: "How is content moderated?",
          answer: "Content moderation is handled by each individual source according to their own policies and community guidelines. Mommy's Place displays content as provided by these sources and includes rating filters to help users control what they see."
        },
        {
          question: "Can I report inappropriate content?",
          answer: "Since content is sourced from external platforms, reports should be made directly to the original source. Each source has its own reporting mechanisms and community standards. Use the rating filters to avoid content you find inappropriate."
        },
        {
          question: "What do the content ratings mean?",
          answer: "Content ratings vary by source but generally include: Safe (appropriate for all ages), General (mild content), Sensitive/Questionable (mature themes), and Explicit (adult content). Use the rating filters to control what content appears in your searches."
        },
        {
          question: "Is my browsing activity tracked?",
          answer: "Mommy's Place respects user privacy. We don't track individual browsing habits or store personal data. Search queries are processed server-side to fetch results from external sources, but no user-identifiable information is logged or retained."
        }
      ]
    }
  ]

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-bg to-dark-accent text-text-primary relative">
      <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      
      {/* Content with blur effect when menu is open */}
      <div className={`transition-all duration-500 ease-in-out ${
        isMenuOpen ? 'blur-sm ml-80 pointer-events-none select-none' : ''
      }`}>
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          {/* Title Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-semibold mb-4 text-text-primary tracking-tight">
              Frequently Asked Questions
            </h1>
            <p className="text-text-secondary text-lg font-light">
              Find answers to common questions about Mommy's Place
            </p>
          </div>

          {/* FAQ Content */}
          <div className="space-y-8">
            {faqData.map((category, categoryIndex) => (
              <div key={categoryIndex} className="bg-dark-card border border-dark-hover rounded-lg p-6">
                <h2 className="text-2xl font-medium mb-6 text-text-primary border-b border-dark-hover pb-3">
                  {category.category}
                </h2>
                
                <div className="space-y-4">
                  {category.questions.map((faq, questionIndex) => {
                    const globalIndex = categoryIndex * 100 + questionIndex
                    const isOpen = openQuestions.includes(globalIndex)
                    
                    return (
                      <div key={questionIndex} className="border border-dark-hover rounded-lg">
                        <button
                          onClick={() => toggleQuestion(globalIndex)}
                          className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-dark-hover transition-colors duration-200"
                        >
                          <h3 className="text-lg font-medium text-text-primary pr-4">
                            {faq.question}
                          </h3>
                          <svg
                            className={`w-5 h-5 text-text-secondary transition-transform duration-200 flex-shrink-0 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        
                        {isOpen && (
                          <div className="px-6 pb-4 border-t border-dark-hover">
                            <p className="text-text-muted leading-relaxed pt-4">
                              {faq.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Contact Section */}
          <div className="mt-12 text-center bg-dark-card border border-dark-hover rounded-lg p-8">
            <h2 className="text-2xl font-medium mb-4 text-text-primary">
              Still have questions?
            </h2>
            <p className="text-text-muted mb-6">
              If you couldn't find the answer you were looking for, feel free to reach out through our social channels.
            </p>
            <p className="text-text-muted text-center">
              Contact links will be available soon.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}