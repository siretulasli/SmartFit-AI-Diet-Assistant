/**
 * SmartFit v3 - Internationalization Module
 * Supports English and Turkish
 */

const translations = {
    en: {
        nav: {
            dashboard: "Dashboard",
            chat: "Chat",
            recipes: "Diet Recipes",
            fitness: "Fitness",
            profile: "Profile",
            progress: "Progress",
            settings: "Settings",
            logout: "Logout"
        },
        auth: {
            login: "Sign In",
            register: "Create Account",
            email: "Email Address",
            password: "Password",
            confirmPassword: "Confirm Password",
            fullName: "Full Name",
            welcomeBack: "Welcome Back",
            loginSubtitle: "Sign in to continue tracking your nutrition",
            createAccount: "Create Account",
            registerSubtitle: "Start your journey to a healthier lifestyle",
            noAccount: "Don't have an account?",
            hasAccount: "Already have an account?",
            signIn: "Sign in",
            createOne: "Create one",
            passwordsDoNotMatch: "Passwords do not match",
            invalidCredentials: "Invalid email or password",
            emailExists: "Email already registered",
            fillAllFields: "Please fill in all fields",
            accountCreated: "Account created successfully!",
            forgotPassword: "Forgot Password?",
            forgotPasswordInfo: "Please contact support to reset your password.",
            close: "Close"
        },
        dashboard: {
            hello: "Hello",
            welcomeMessage: "Track your nutrition journey",
            caloriesTitle: "Calories Today",
            waterTitle: "Water Intake",
            mealsTitle: "Meals Logged",
            todaysMeals: "Today's Meals",
            addViaChat: "+ Add via Chat",
            noMeals: "No meals yet",
            useChatToLog: "Use the chat to log your meals",
            waterTracker: "Water Tracker",
            add: "Add",
            motivationTitle: "💪 Daily Motivation",
            fitnessTitle: "🏃 Fitness Tips",
            mealSuggestions: "🍽️ Meal Suggestions",
            viewAllRecipes: "View All Recipes →",
            breakfast: "Breakfast",
            lunch: "Lunch",
            dinner: "Dinner",
            dessert: "Dessert",
            yourDiet: "Your Recommended Diet",
            viewFitness: "View Fitness →"
        },
        chat: {
            title: "SmartFit Assistant",
            subtitle: "Tell me what you ate and I'll track the calories",
            placeholder: "Tell me what you ate...",
            welcome: "👋 Hello! I'm your SmartFit nutrition assistant.",
            welcomeDesc: "Tell me what you've eaten, and I'll automatically calculate the calories and log it for you.",
            tryExamples: "Try saying something like:",
            example1: "I had an apple and a banana for breakfast",
            example2: "Just ate 2 slices of pizza",
            example3: "I drank a coffee and had some toast",
            detected: "I detected",
            total: "Total",
            logged: "Logged Foods",
            noFoodsDetected: "I couldn't detect any foods in your message. Try mentioning specific foods.",
            uploadImage: "Upload food image",
            imageUploaded: "Image uploaded successfully!"
        },
        recipes: {
            title: "🥗 Diet Recipes",
            subtitle: "Healthy and delicious meal ideas for your diet",
            categories: "Categories",
            all: "All",
            breakfast: "🌅 Breakfast",
            lunch: "☀️ Lunch",
            dinner: "🌙 Dinner",
            dessert: "🍰 Dessert",
            calories: "calories",
            viewRecipe: "View Recipe",
            ingredients: "Ingredients",
            instructions: "Instructions",
            nutritionInfo: "Nutrition Info",
            close: "Close"
        },
        fitness: {
            title: "Fitness Center",
            subtitle: "Exercises, workouts, and motivation for your fitness journey",
            all: "All",
            todayWorkout: "Today's Workout",
            targetMuscle: "Target Muscle",
            category: "Category",
            homeOk: "Home Friendly",
            watchOnYoutube: "Watch on YouTube"
        },
        settings: {
            title: "Settings",
            subtitle: "Manage your profile and preferences",
            profileInfo: "Profile Information",
            dietRecommendation: "Diet Recommendation",
            noProfile: "No profile yet",
            completeProfile: "Complete Profile",
            completeProfileFirst: "Complete your profile first to get diet recommendations",
            editProfile: "Edit Profile",
            saveChanges: "Save Changes",
            profileUpdated: "Profile updated successfully!",
            bmiCategory: "Category",
            dailyCalories: "Daily Calories",
            recommendation: "Personalized Recommendation",
            noDietRec: "Complete your profile for personalized diet recommendations",
            changePassword: "Change Password",
            currentPassword: "Current Password",
            newPassword: "New Password",
            confirmNewPassword: "Confirm New Password",
            passwordChanged: "Password changed successfully!",
            passwordsDoNotMatch: "Passwords do not match",
            wrongPassword: "Current password is incorrect"
        },
        profile: {
            height: "Height",
            weight: "Weight",
            age: "Age",
            gender: "Gender",
            activity: "Activity Level",
            smoking: "Smoking",
            goal: "Goal",
            dietType: "Diet Type",
            medications: "Medications",
            conditions: "Health Conditions"
        },
        motivationQuotes: [
            "💪 Your body can stand almost anything. It's your mind that you have to convince!",
            "🌟 The only bad workout is the one that didn't happen!",
            "🔥 Success starts with self-discipline!",
            "💫 Small progress is still progress. Keep going!",
            "🏆 You don't have to be extreme, just consistent!",
            "⭐ Take care of your body. It's the only place you have to live!",
            "🎯 Set goals, smash them, repeat!",
            "💚 Healthy eating is a form of self-respect!"
        ],
        fitnessTips: [
            { icon: "🚶", title: "Take a Walk", desc: "30 minutes of walking daily boosts your mood and burns calories" },
            { icon: "🧘", title: "Stretch Daily", desc: "5-10 minutes of stretching improves flexibility and reduces stress" },
            { icon: "💧", title: "Stay Hydrated", desc: "Drink at least 8 glasses of water throughout the day" },
            { icon: "😴", title: "Sleep Well", desc: "7-8 hours of quality sleep is essential for recovery" },
            { icon: "🏋️", title: "Strength Training", desc: "Build muscle to boost metabolism and burn more calories" },
            { icon: "🥗", title: "Eat Balanced", desc: "Include protein, carbs and healthy fats in every meal" }
        ],
        common: {
            loading: "Loading",
            error: "Error",
            success: "Success",
            cal: "cal",
            ml: "ml",
            save: "Save",
            cancel: "Cancel",
            delete: "Delete",
            language: "Language",
            english: "English",
            turkish: "Türkçe"
        },
        bmi: {
            title: "BMI Analysis",
            value: "BMI Value",
            category: "Category",
            underweight: "Underweight",
            normal: "Normal",
            overweight: "Overweight",
            obese: "Obese",
            underweightDesc: "Your BMI indicates you are underweight. Consider consulting a nutritionist for a balanced weight gain plan.",
            normalDesc: "Your BMI is in a healthy range. Maintain your current lifestyle with balanced nutrition and regular exercise.",
            overweightDesc: "Your BMI indicates overweight. A moderate calorie deficit with increased physical activity is recommended.",
            obeseDesc: "Your BMI indicates obesity which may increase health risks. Consider consulting a healthcare professional.",
            underweightRisk: "Low weight may cause weakness, nutritional deficiencies, and immune system issues.",
            normalRisk: "Healthy weight range. Continue maintaining a balanced lifestyle.",
            overweightRisk: "Excess weight may increase risk of type 2 diabetes, heart disease, and joint problems.",
            obeseRisk: "Obesity significantly increases risk of heart disease, diabetes, sleep apnea, and other conditions.",
            influence: "How BMI Affects Your Diet",
            calorieImpact: "Your BMI directly influences your daily calorie target: ",
            deficitNote: "calorie deficit is applied for weight loss goals.",
            surplusNote: "calorie surplus is applied for weight gain goals.",
            maintenanceNote: "calories are set to maintain your current weight."
        },
        progress: {
            title: "Progress Tracking",
            subtitle: "Track your journey with weekly updates",
            weight: "Current Weight",
            energy: "Energy Level",
            adherence: "Diet Adherence",
            energyLow: "Low",
            energyNormal: "Normal",
            energyHigh: "High",
            submit: "Submit Progress",
            history: "Progress History",
            noData: "No progress data yet. Submit your first weekly update!",
            weekNum: "Week",
            change: "Change",
            insight: "Insight",
            avgAdherence: "Average Adherence",
            totalChange: "Total Weight Change"
        },
        video: {
            unavailable: "Video currently unavailable",
            tryLater: "Please try again later",
            loading: "Loading video..."
        }
    },
    tr: {
        nav: {
            dashboard: "Panel",
            chat: "Sohbet",
            recipes: "Diyet Tarifleri",
            fitness: "Fitness",
            profile: "Profil",
            progress: "İlerleme",
            settings: "Ayarlar",
            logout: "Çıkış"
        },
        auth: {
            login: "Giriş Yap",
            register: "Hesap Oluştur",
            email: "E-posta Adresi",
            password: "Şifre",
            confirmPassword: "Şifre Tekrar",
            fullName: "Ad Soyad",
            welcomeBack: "Tekrar Hoşgeldiniz",
            loginSubtitle: "Beslenme takibinize devam etmek için giriş yapın",
            createAccount: "Hesap Oluştur",
            registerSubtitle: "Sağlıklı yaşam yolculuğunuza başlayın",
            noAccount: "Hesabınız yok mu?",
            hasAccount: "Zaten hesabınız var mı?",
            signIn: "Giriş yap",
            createOne: "Oluştur",
            passwordsDoNotMatch: "Şifreler eşleşmiyor",
            invalidCredentials: "Geçersiz e-posta veya şifre",
            emailExists: "Bu e-posta zaten kayıtlı",
            fillAllFields: "Lütfen tüm alanları doldurun",
            accountCreated: "Hesap başarıyla oluşturuldu!",
            forgotPassword: "Şifremi Unuttum?",
            forgotPasswordInfo: "Şifrenizi sıfırlamak için destek ile iletişime geçin.",
            close: "Kapat"
        },
        dashboard: {
            hello: "Merhaba",
            welcomeMessage: "Beslenme yolculuğunuzu takip edin",
            caloriesTitle: "Bugünkü Kalori",
            waterTitle: "Su Tüketimi",
            mealsTitle: "Öğün Sayısı",
            todaysMeals: "Bugünkü Öğünler",
            addViaChat: "+ Sohbetten Ekle",
            noMeals: "Henüz öğün yok",
            useChatToLog: "Öğünlerinizi kaydetmek için sohbeti kullanın",
            waterTracker: "Su Takibi",
            add: "Ekle",
            motivationTitle: "💪 Günün Motivasyonu",
            fitnessTitle: "🏃 Fitness Önerileri",
            mealSuggestions: "🍽️ Yemek Önerileri",
            viewAllRecipes: "Tüm Tarifleri Gör →",
            breakfast: "Kahvaltı",
            lunch: "Öğle",
            dinner: "Akşam",
            dessert: "Tatlı",
            yourDiet: "Önerilen Diyetiniz",
            viewFitness: "Fitness'a Git →"
        },
        chat: {
            title: "SmartFit Asistan",
            subtitle: "Ne yediğinizi söyleyin, kalorileri takip edeyim",
            placeholder: "Ne yediniz...",
            welcome: "👋 Merhaba! Ben SmartFit beslenme asistanınızım.",
            welcomeDesc: "Ne yediğinizi söyleyin, kalorileri otomatik hesaplayıp kaydedeceğim.",
            tryExamples: "Şunları deneyebilirsiniz:",
            example1: "Kahvaltıda elma ve muz yedim",
            example2: "2 dilim pizza yedim",
            example3: "Bir kahve içtim ve tost yedim",
            detected: "Tespit ettiklerim",
            total: "Toplam",
            logged: "Kaydedilen Yiyecekler",
            noFoodsDetected: "Mesajınızda yiyecek tespit edemedim. Belirli yiyecekler belirtmeyi deneyin.",
            uploadImage: "Yemek fotoğrafı yükle",
            imageUploaded: "Fotoğraf başarıyla yüklendi!"
        },
        recipes: {
            title: "🥗 Diyet Tarifleri",
            subtitle: "Diyetiniz için sağlıklı ve lezzetli yemek fikirleri",
            categories: "Kategoriler",
            all: "Tümü",
            breakfast: "🌅 Kahvaltı",
            lunch: "☀️ Öğle",
            dinner: "🌙 Akşam",
            dessert: "🍰 Tatlı",
            calories: "kalori",
            viewRecipe: "Tarifi Gör",
            ingredients: "Malzemeler",
            instructions: "Yapılışı",
            nutritionInfo: "Besin Değerleri",
            close: "Kapat"
        },
        fitness: {
            title: "Fitness Merkezi",
            subtitle: "Fitness yolculuğunuz için egzersizler, antrenmanlar ve motivasyon",
            all: "Tümü",
            todayWorkout: "Bugünün Antrenmanı",
            targetMuscle: "Hedef Kas",
            category: "Kategori",
            homeOk: "Evde Yapılabilir",
            watchOnYoutube: "YouTube'da İzle"
        },
        settings: {
            title: "Ayarlar",
            subtitle: "Profilinizi ve tercihlerinizi yönetin",
            profileInfo: "Profil Bilgileri",
            dietRecommendation: "Diyet Önerisi",
            noProfile: "Henüz profil yok",
            completeProfile: "Profili Tamamla",
            completeProfileFirst: "Diyet önerileri almak için profilinizi tamamlayın",
            editProfile: "Profili Düzenle",
            saveChanges: "Değişiklikleri Kaydet",
            profileUpdated: "Profil başarıyla güncellendi!",
            bmiCategory: "Kategori",
            dailyCalories: "Günlük Kalori",
            recommendation: "Kişisel Öneri",
            noDietRec: "Kişiselleştirilmiş diyet önerileri için profilinizi tamamlayın",
            changePassword: "Şifre Değiştir",
            currentPassword: "Mevcut Şifre",
            newPassword: "Yeni Şifre",
            confirmNewPassword: "Yeni Şifre Tekrar",
            passwordChanged: "Şifre başarıyla değiştirildi!",
            passwordsDoNotMatch: "Şifreler eşleşmiyor",
            wrongPassword: "Mevcut şifre yanlış"
        },
        profile: {
            height: "Boy",
            weight: "Kilo",
            age: "Yaş",
            gender: "Cinsiyet",
            activity: "Aktivite Düzeyi",
            smoking: "Sigara",
            goal: "Hedef",
            dietType: "Diyet Tipi",
            medications: "İlaçlar",
            conditions: "Sağlık Durumları"
        },
        motivationQuotes: [
            "💪 Vücudunuz neredeyse her şeye dayanabilir. Asıl ikna etmeniz gereken zihniniz!",
            "🌟 Yapılmayan antrenman, kötü antrenmanın ta kendisidir!",
            "🔥 Başarı öz disiplinle başlar!",
            "💫 Küçük ilerleme de ilerlemedir. Devam edin!",
            "🏆 Aşırı olmak zorunda değilsiniz, tutarlı olun yeter!",
            "⭐ Vücudunuza iyi bakın. Yaşayacak tek yeriniz orası!",
            "🎯 Hedef koyun, başarın, tekrarlayın!",
            "💚 Sağlıklı beslenme, kendinize saygının bir biçimidir!"
        ],
        fitnessTips: [
            { icon: "🚶", title: "Yürüyüş Yapın", desc: "Günlük 30 dakika yürüyüş ruh halinizi iyileştirir ve kalori yakar" },
            { icon: "🧘", title: "Günlük Esneme", desc: "5-10 dakikalık esneme esnekliği artırır ve stresi azaltır" },
            { icon: "💧", title: "Bol Su İçin", desc: "Gün boyunca en az 8 bardak su için" },
            { icon: "😴", title: "Kaliteli Uyku", desc: "7-8 saat kaliteli uyku toparlanma için şart" },
            { icon: "🏋️", title: "Güç Antrenmanı", desc: "Kas yaparak metabolizmanızı hızlandırın" },
            { icon: "🥗", title: "Dengeli Beslenin", desc: "Her öğünde protein, karbonhidrat ve sağlıklı yağ tüketin" }
        ],
        common: {
            loading: "Yükleniyor",
            error: "Hata",
            success: "Başarılı",
            cal: "kal",
            ml: "ml",
            save: "Kaydet",
            cancel: "İptal",
            delete: "Sil",
            language: "Dil",
            english: "English",
            turkish: "Türkçe"
        },
        bmi: {
            title: "VKİ Analizi",
            value: "VKİ Değeri",
            category: "Kategori",
            underweight: "Zayıf",
            normal: "Normal",
            overweight: "Fazla Kilolu",
            obese: "Obez",
            underweightDesc: "VKİ değeriniz düşük kilo göstermektedir. Dengeli kilo alımı için bir beslenme uzmanına danışmanız önerilir.",
            normalDesc: "VKİ değeriniz sağlıklı aralıkta. Dengeli beslenme ve düzenli egzersizle mevcut yaşam tarzınızı sürdürün.",
            overweightDesc: "VKİ değeriniz fazla kilo göstermektedir. Artan fiziksel aktivite ile birlikte ılımlı bir kalori açığı önerilir.",
            obeseDesc: "VKİ değeriniz obezite göstermektedir, bu durum sağlık risklerini artırabilir. Bir sağlık uzmanına danışmanız önerilir.",
            underweightRisk: "Düşük kilo; halsizlik, besin eksiklikleri ve bağışıklık sistemi sorunlarına neden olabilir.",
            normalRisk: "Sağlıklı kilo aralığı. Dengeli yaşam tarzını sürdürmeye devam edin.",
            overweightRisk: "Fazla kilo; tip 2 diyabet, kalp hastalığı ve eklem sorunları riskini artırabilir.",
            obeseRisk: "Obezite; kalp hastalığı, diyabet, uyku apnesi ve diğer durumların riskini önemli ölçüde artırır.",
            influence: "VKİ Diyetinizi Nasıl Etkiler",
            calorieImpact: "VKİ değeriniz günlük kalori hedefinizi doğrudan etkiler: ",
            deficitNote: "kilo verme hedefleri için kalori açığı uygulanır.",
            surplusNote: "kilo alma hedefleri için kalori fazlası uygulanır.",
            maintenanceNote: "mevcut kilonuzu korumak için kalori ayarlanır."
        },
        progress: {
            title: "İlerleme Takibi",
            subtitle: "Haftalık güncellemelerle yolculuğunuzu takip edin",
            weight: "Mevcut Kilo",
            energy: "Enerji Seviyesi",
            adherence: "Diyet Uyumu",
            energyLow: "Düşük",
            energyNormal: "Normal",
            energyHigh: "Yüksek",
            submit: "İlerleme Kaydet",
            history: "İlerleme Geçmişi",
            noData: "Henüz ilerleme verisi yok. İlk haftalık güncellemenizi gönderin!",
            weekNum: "Hafta",
            change: "Değişim",
            insight: "Değerlendirme",
            avgAdherence: "Ortalama Uyum",
            totalChange: "Toplam Kilo Değişimi"
        },
        video: {
            unavailable: "Video şu anda mevcut değil",
            tryLater: "Lütfen daha sonra tekrar deneyin",
            loading: "Video yükleniyor..."
        }
    }
};

let currentLang = localStorage.getItem('smartfit_lang') || 'en';

export function t(keyPath) {
    const keys = keyPath.split('.');
    let value = translations[currentLang];
    for (const key of keys) {
        if (value && value[key] !== undefined) {
            value = value[key];
        } else {
            value = translations['en'];
            for (const k of keys) {
                if (value && value[k] !== undefined) { value = value[k]; } else { return keyPath; }
            }
            return value;
        }
    }
    return value;
}

export function getLang() { return currentLang; }

export function setLang(lang) {
    if (translations[lang]) {
        currentLang = lang;
        localStorage.setItem('smartfit_lang', lang);
        return true;
    }
    return false;
}

export function getRandomQuote() {
    const quotes = t('motivationQuotes');
    return quotes[Math.floor(Math.random() * quotes.length)];
}

export function getFitnessTips() {
    return t('fitnessTips');
}

export default { t, getLang, setLang, getRandomQuote, getFitnessTips };
