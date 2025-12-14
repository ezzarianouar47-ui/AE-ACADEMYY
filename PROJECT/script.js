        // Session state management
        let formSubmitted = false;
        let popupTimer = null;
        
        // Initialize on page load
        document.addEventListener('DOMContentLoaded', function() {
            // Check if user has already submitted form in this session
            if (sessionStorage.getItem('tradingFormSubmitted')) {
                formSubmitted = true;
                updateButtonState();
            }
            
            // Setup loading video
            const loadingVideo = document.querySelector('.loading-video');
            const loadingVideoContainer = document.getElementById('loadingVideo');
            const mainContent = document.getElementById('mainContent');
            
            // When loading video ends (after ~5 seconds), show main content
            loadingVideo.addEventListener('ended', function() {
                transitionToMainContent(loadingVideoContainer, mainContent);
            });
            
            // Force transition if video doesn't auto-play or has issues
            setTimeout(function() {
                if (loadingVideoContainer.style.display !== 'none') {
                    transitionToMainContent(loadingVideoContainer, mainContent);
                }
            }, 5500); // Slightly longer than 5 seconds as fallback
            
            // Setup form submission
            document.getElementById('registrationForm').addEventListener('submit', function(e) {
                e.preventDefault();
                submitForm();
            });
        });
        
        // Transition from loading video to main content
        function transitionToMainContent(loadingContainer, mainContent) {
            // Fade out loading video
            loadingContainer.style.opacity = '0';
            
            // After fade out, hide loading video and show main content
            setTimeout(function() {
                loadingContainer.style.display = 'none';
                mainContent.style.display = 'block';
                
                // Fade in main content
                setTimeout(function() {
                    mainContent.style.opacity = '1';
                    
                    // Start YouTube video
                    startYouTubeVideo();
                    
                    // Start 30-second timer for popup (only if form not already submitted)
                    if (!formSubmitted) {
                        startPopupTimer();
                    }
                }, 100);
            }, 800);
        }
        
        // Start YouTube video
        function startYouTubeVideo() {
            const iframe = document.getElementById('youtubeVideo');
            // Get current src without autoplay
            let src = iframe.src;
            // Update src to enable autoplay
            src = src.replace('autoplay=0', 'autoplay=1');
            iframe.src = src;
        }
        
        // Start 30-second timer for popup
        function startPopupTimer() {
            popupTimer = setTimeout(function() {
                if (!formSubmitted) {
                    openPopup();
                }
            }, 30000); // 30 seconds
        }
        
        // Open popup function
        function openPopup() {
            if (formSubmitted) return;
            
            const popup = document.getElementById('popup');
            const popupContent = document.getElementById('popupContent');
            
            popup.style.display = 'flex';
            
            // Trigger reflow for smooth animation
            void popup.offsetWidth;
            
            setTimeout(function() {
                popup.style.opacity = '1';
                popupContent.classList.add('show');
            }, 10);
            
            // Prevent closing by clicking outside
            popup.addEventListener('click', function(e) {
                if (e.target === this && !formSubmitted) {
                    showNotification("3AFAK KAML LES INFO BACH TFRG F VIDEO", "warning");
                }
            });
        }
        
        // Show notification
        function showNotification(message, type = "info") {
            const notification = document.getElementById('notification');
            
            // Clear any existing classes
            notification.className = 'notification';
            
            // Set message and type
            notification.innerHTML = '';
            
            // Add icon based on type
            let icon = 'info-circle';
            if (type === 'success') icon = 'check-circle';
            if (type === 'error') icon = 'exclamation-circle';
            if (type === 'warning') icon = 'exclamation-triangle';
            
            notification.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
            notification.classList.add(type);
            
            // Show notification
            setTimeout(() => {
                notification.classList.add('show');
            }, 10);
            
            // Hide notification after 4 seconds
            setTimeout(() => {
                notification.classList.remove('show');
            }, 4000);
        }
        
        // Validate form fields
        function validateForm() {
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const wa = document.getElementById('wa').value.trim();
            let isValid = true;
            
            // Reset error messages
            document.getElementById('nameError').style.display = 'none';
            document.getElementById('emailError').style.display = 'none';
            document.getElementById('waError').style.display = 'none';
            
            // Validate name
            if (!name) {
                document.getElementById('nameError').style.display = 'block';
                isValid = false;
            }
            
            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!email || !emailRegex.test(email)) {
                document.getElementById('emailError').style.display = 'block';
                isValid = false;
            }
            
            // Validate Moroccan WhatsApp number (format: 0633520780)
            const marocPhoneRegex = /^0[6-7]\d{8}$/;
            if (!wa || !marocPhoneRegex.test(wa)) {
                document.getElementById('waError').style.display = 'block';
                isValid = false;
            }
            
            return isValid;
        }
        
        // Submit form function
        function submitForm() {
            // Validate form
            if (!validateForm()) {
                showNotification("Please fill in all required fields correctly", "error");
                return;
            }
            
            const form = document.getElementById("registrationForm");
            const formData = new FormData(form);
            
            // Add security key
            formData.append("key", "SECRET123");
            
            // Google Apps Script URL - REPLACE WITH YOUR URL
            const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw8x_tD7gQn_fL5zf5O616ny9o99PZJP8SJO4ozxKTJvAG_kEStaAf8yQ6J6i4BssfamA/exec";
            
            fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                body: formData
            })
            .then(res => res.text())
            .then(response => {
                if (response.includes("SUCCESS")) {
                    // Mark form as submitted
                    formSubmitted = true;
                    sessionStorage.setItem('tradingFormSubmitted', 'true');
                    
                    // Update button state
                    updateButtonState();
                    
                    // Clear the popup timer if it's still running
                    if (popupTimer) {
                        clearTimeout(popupTimer);
                    }
                    
                    // Close popup with smooth animation
                    closePopup();
                    
                    // Show success message
                    showNotification(
                        "Thank you! Your access has been unlocked successfully 🚀",
                        "success"
                    );
                } else {
                    throw new Error("Server error");
                }
            })
            .catch(err => {
                showNotification(
                    "Submission failed. Please try again later.",
                    "error"
                );
                console.error(err);
            });
        }
        
        // Close popup function
        function closePopup() {
            const popup = document.getElementById('popup');
            const popupContent = document.getElementById('popupContent');
            
            popupContent.classList.remove('show');
            popup.style.opacity = '0';
            
            setTimeout(function() {
                popup.style.display = 'none';
                // Reset form
                document.getElementById('registrationForm').reset();
            }, 500);
        }
        
        // Update button state after form submission
        function updateButtonState() {
            const accessButtonSidebar = document.getElementById('accessButtonSidebar');
            const submitButton = document.getElementById('submitFormBtn');
            
            if (formSubmitted) {
                // Update sidebar button
                accessButtonSidebar.classList.add('submitted');
                accessButtonSidebar.innerHTML = '<i class="fas fa-check"></i> Already Registered';
                accessButtonSidebar.onclick = null;
                
                // Update submit button in form (if form is open)
                submitButton.classList.add('submitted');
                submitButton.innerHTML = '<i class="fas fa-check"></i> Already Registered';
                submitButton.type = 'button';
            }
        }
        
        // Prevent ESC key from closing the form
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const popup = document.getElementById('popup');
                if (popup.style.display === 'flex' && !formSubmitted) {
                    e.preventDefault();
                    showNotification("Please complete the form to continue", "warning");
                }
            }
        });
