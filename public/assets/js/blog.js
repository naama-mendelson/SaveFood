"use strict";
// Blog functionality
const categoryTags = document.querySelectorAll('.category-tag');
const blogPosts = document.querySelectorAll('.blog-post');
// Category filtering
categoryTags.forEach(tag => {
    tag.addEventListener('click', () => {
        // Remove active class from all tags
        categoryTags.forEach(t => t.classList.remove('active'));
        // Add active class to clicked tag
        tag.classList.add('active');
        const category = tag.textContent?.trim() || '';
        // Filter posts
        blogPosts.forEach(post => {
            const postCategory = post.querySelector('.blog-post-category')?.textContent?.trim() || '';
            if (category === 'הכל' || postCategory === category) {
                post.style.display = 'block';
                // Add fade-in animation
                post.style.animation = 'fadeIn 0.5s ease';
            }
            else {
                post.style.display = 'none';
            }
        });
    });
});
// Blog post click - scroll to top and show message
blogPosts.forEach(post => {
    post.addEventListener('click', (e) => {
        // Prevent if clicking on a link
        if (e.target.tagName === 'A')
            return;
        // Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // Show toast message
        const postTitle = post.querySelector('h3')?.textContent || 'מאמר';
        showBlogToast(`📖 פותח את: ${postTitle}...`);
        // Simulate loading
        setTimeout(() => {
            showBlogToast('💡 תכונה זו תהיה זמינה בקרוב! בינתיים תהנו מהמוצרים שלנו 🍽️');
        }, 1000);
    });
});
// Toast notification
const showBlogToast = (message) => {
    let toast = document.getElementById('blogToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'blogToast';
        toast.style.cssText = `
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--card);
      color: var(--text);
      padding: 1rem 2rem;
      border-radius: 0.75rem;
      border: 2px solid var(--accent);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      z-index: 1000;
      font-weight: 600;
      max-width: 90%;
      text-align: center;
      animation: slideUp 0.3s ease;
    `;
        document.body.appendChild(toast);
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
      }
    `;
        document.head.appendChild(style);
    }
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => {
        if (toast) {
            toast.style.animation = 'slideUp 0.3s ease reverse';
            setTimeout(() => {
                if (toast)
                    toast.style.display = 'none';
            }, 300);
        }
    }, 3000);
};
// Add hover effect to read more links
const readMoreLinks = document.querySelectorAll('.read-more');
readMoreLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.stopPropagation();
        const post = e.target.closest('.blog-post');
        const postTitle = post?.querySelector('h3')?.textContent || 'מאמר';
        showBlogToast(`📖 טוען את: ${postTitle}...`);
        setTimeout(() => {
            showBlogToast('💡 תכונה זו תהיה זמינה בקרוב!');
        }, 800);
    });
});
// Newsletter form
const newsletterForm = document.getElementById('newsletterForm');
const newsletterEmail = document.getElementById('newsletterEmail');
if (newsletterForm && newsletterEmail) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = newsletterEmail.value.trim();
        if (!email) {
            showBlogToast('❌ נא להזין כתובת אימייל');
            return;
        }
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showBlogToast('❌ כתובת אימייל לא תקינה');
            return;
        }
        // Simulate subscription
        showBlogToast('📧 מעבד את ההרשמה...');
        setTimeout(() => {
            showBlogToast(`✅ תודה! נרשמת בהצלחה לניוזלטר 💚`);
            newsletterForm.reset();
        }, 1000);
    });
}
