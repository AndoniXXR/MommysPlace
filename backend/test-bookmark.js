// Test script to debug bookmark issues

// Simulate a bookmark request from e6ai
const testE6aiBookmark = async () => {
  try {
    console.log('Testing e6ai bookmark...')
    
    // This is what e6ai might send vs what e621 sends
    const e6aiPost = {
      userId: 'test-user',
      postId: '12345',
      sourceApi: 'e6ai',
      postData: {
        id: '12345',
        file_url: 'https://static1.e6ai.net/data/image/12345.jpg',
        preview_url: 'https://static1.e6ai.net/data/preview/12345.jpg',
        width: 800,
        height: 600,
        file_ext: 'jpg',
        rating: 'explicit',
        source: 'e6ai',
        tags: ['test', 'furry', 'anthro'], // Simple array instead of categories
        // No tag_categories like e621 has
        tag_string: 'test furry anthro',
        tag_string_general: 'test furry anthro'
      }
    }

    const e621Post = {
      userId: 'test-user', 
      postId: '67890',
      sourceApi: 'e621',
      postData: {
        id: '67890',
        file_url: 'https://static1.e621.net/data/image/67890.jpg',
        preview_url: 'https://static1.e621.net/data/preview/67890.jpg',
        width: 1024,
        height: 768,
        file_ext: 'png',
        rating: 'safe',
        source: 'e621',
        tags: ['character:sonic', 'artist:example', 'general:blue'],
        tag_categories: {
          general: ['blue', 'fast'],
          artist: ['example'],
          character: ['sonic'],
          copyright: ['sonic_series'],
          species: ['hedgehog'],
          meta: ['high_res']
        },
        tag_string: 'character:sonic artist:example general:blue',
        tag_string_general: 'blue fast',
        tag_string_artist: 'example',
        tag_string_character: 'sonic',
        tag_string_copyright: 'sonic_series',
        tag_string_species: 'hedgehog',
        tag_string_meta: 'high_res'
      }
    }

    console.log('\n=== E6AI POST STRUCTURE ===')
    console.log(JSON.stringify(e6aiPost, null, 2))

    console.log('\n=== E621 POST STRUCTURE ===')
    console.log(JSON.stringify(e621Post, null, 2))

    console.log('\n=== DIFFERENCES ===')
    console.log('E6AI has tag_categories:', !!e6aiPost.postData.tag_categories)
    console.log('E621 has tag_categories:', !!e621Post.postData.tag_categories)
    console.log('E6AI tags type:', typeof e6aiPost.postData.tags, Array.isArray(e6aiPost.postData.tags))
    console.log('E621 tags type:', typeof e621Post.postData.tags, Array.isArray(e621Post.postData.tags))

  } catch (error) {
    console.error('Test error:', error)
  }
}

testE6aiBookmark()
