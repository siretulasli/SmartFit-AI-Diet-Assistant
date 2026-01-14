/**
 * SmartFit v3 - Fitness Data Module
 * 30+ exercises with categories, descriptions, and video links
 */

export const exerciseCategories = {
    full_body: { icon: '🏋️', nameEn: 'Full Body', nameTr: 'Tüm Vücut' },
    legs: { icon: '🦵', nameEn: 'Legs', nameTr: 'Bacak' },
    glutes: { icon: '🍑', nameEn: 'Glutes', nameTr: 'Kalça' },
    cardio: { icon: '❤️', nameEn: 'Cardio', nameTr: 'Kardiyo' },
    dumbbell: { icon: '💪', nameEn: 'Dumbbell', nameTr: 'Dambıl' },
    home: { icon: '🏠', nameEn: 'Home Workouts', nameTr: 'Ev Egzersizleri' }
};

export const exercises = [
    // FULL BODY
    { id: 1, category: 'full_body', nameEn: 'Burpees', nameTr: 'Burpi', muscleEn: 'Full Body', muscleTr: 'Tüm Vücut', youtube: 'https://www.youtube.com/embed/dZgVxmf6jkA', descEn: 'Explosive full-body exercise combining squat, plank, and jump. Start standing, drop to push-up position, do a push-up, jump feet forward, then jump up with arms overhead.', descTr: 'Squat, plank ve zıplama hareketlerini birleştiren patlayıcı tüm vücut egzersizi. Ayakta başlayın, şınav pozisyonuna inin, şınav yapın, ayaklarınızı öne atlayın ve kollarınız yukarıda zıplayın.', homeOk: true },
    { id: 2, category: 'full_body', nameEn: 'Mountain Climbers', nameTr: 'Dağcı', muscleEn: 'Core, Shoulders, Legs', muscleTr: 'Karın, Omuz, Bacak', youtube: 'https://www.youtube.com/embed/nmwgirgXLYM', descEn: 'Dynamic plank exercise. Start in push-up position, drive knees alternately toward chest in a running motion while keeping core tight.', descTr: 'Dinamik plank egzersizi. Şınav pozisyonunda başlayın, dizlerinizi sırayla göğsünüze doğru koşu hareketi yaparak çekin.', homeOk: true },
    { id: 3, category: 'full_body', nameEn: 'Jumping Jacks', nameTr: 'Jumping Jack', muscleEn: 'Full Body, Cardio', muscleTr: 'Tüm Vücut, Kardiyo', youtube: 'https://www.youtube.com/embed/c4DAnQ6DtF8', descEn: 'Classic cardio exercise. Jump while spreading legs and raising arms overhead, then return to starting position.', descTr: 'Klasik kardiyo egzersizi. Bacakları açarak ve kolları yukarı kaldırarak zıplayın, sonra başlangıç pozisyonuna dönün.', homeOk: true },
    { id: 4, category: 'full_body', nameEn: 'Plank', nameTr: 'Plank', muscleEn: 'Core, Shoulders', muscleTr: 'Karın, Omuz', youtube: 'https://www.youtube.com/embed/pvIjsG5Svck', descEn: 'Isometric core exercise. Hold push-up position with body straight for 30-60 seconds, keeping core engaged.', descTr: 'İzometrik karın egzersizi. Vücudu düz tutarak şınav pozisyonunda 30-60 saniye kalın.', homeOk: true },
    { id: 5, category: 'full_body', nameEn: 'Push-ups', nameTr: 'Şınav', muscleEn: 'Chest, Triceps, Shoulders', muscleTr: 'Göğüs, Triceps, Omuz', youtube: 'https://www.youtube.com/embed/IODxDxX7oi4', descEn: 'Fundamental upper body exercise. Lower body to ground by bending elbows, then push back up keeping body straight.', descTr: 'Temel üst vücut egzersizi. Dirsekleri bükerek vücudu yere indirin, sonra düz tutarak yukarı itin.', homeOk: true },

    // LEGS
    { id: 6, category: 'legs', nameEn: 'Squats', nameTr: 'Squat', muscleEn: 'Quadriceps, Glutes', muscleTr: 'Ön Bacak, Kalça', youtube: 'https://www.youtube.com/embed/aclHkVaku9U', descEn: 'Fundamental lower body exercise. Stand with feet shoulder-width, bend knees to lower hips like sitting in a chair, then stand back up.', descTr: 'Temel alt vücut egzersizi. Ayaklar omuz genişliğinde durun, sandalyeye oturur gibi dizleri bükün, sonra kalkın.', homeOk: true },
    { id: 7, category: 'legs', nameEn: 'Lunges', nameTr: 'Lunge', muscleEn: 'Quadriceps, Hamstrings, Glutes', muscleTr: 'Ön Bacak, Arka Bacak, Kalça', youtube: 'https://www.youtube.com/embed/QOVaHwm-Q6U', descEn: 'Step forward with one leg, lower back knee toward ground, then push back to starting position. Alternate legs.', descTr: 'Bir bacakla öne adım atın, arka dizi yere indirin, sonra başlangıç pozisyonuna dönün. Bacakları değiştirin.', homeOk: true },
    { id: 8, category: 'legs', nameEn: 'Wall Sit', nameTr: 'Duvar Oturuşu', muscleEn: 'Quadriceps', muscleTr: 'Ön Bacak', youtube: 'https://www.youtube.com/embed/y-wV4Venusw', descEn: 'Lean against wall with knees bent at 90 degrees, as if sitting in invisible chair. Hold for 30-60 seconds.', descTr: 'Dizler 90 derece bükülü olarak duvara yaslanın. 30-60 saniye tutun.', homeOk: true },
    { id: 9, category: 'legs', nameEn: 'Calf Raises', nameTr: 'Baldır Kaldırma', muscleEn: 'Calves', muscleTr: 'Baldır', youtube: 'https://www.youtube.com/embed/gwLzBJYoWlI', descEn: 'Stand on edge of step, raise heels as high as possible, then lower below step level. Repeat 15-20 times.', descTr: 'Basamak kenarında durun, topukları yükseltin ve basamak seviyesinin altına indirin. 15-20 kez tekrarlayın.', homeOk: true },
    { id: 10, category: 'legs', nameEn: 'Step-ups', nameTr: 'Basamak Çıkma', muscleEn: 'Quadriceps, Glutes', muscleTr: 'Ön Bacak, Kalça', youtube: 'https://www.youtube.com/embed/dQqApCGd5Ss', descEn: 'Step up onto a bench or sturdy surface with one leg, bring other leg up, then step back down. Alternate legs.', descTr: 'Bir bacakla bank veya sağlam yüzeye çıkın, diğer bacağı yukarı getirin, sonra inin. Bacakları değiştirin.', homeOk: true },

    // GLUTES
    { id: 11, category: 'glutes', nameEn: 'Glute Bridge', nameTr: 'Kalça Köprüsü', muscleEn: 'Glutes, Hamstrings', muscleTr: 'Kalça, Arka Bacak', youtube: 'https://www.youtube.com/embed/wPM8icPu6H8', descEn: 'Lie on back with knees bent, lift hips toward ceiling by squeezing glutes, then lower back down.', descTr: 'Dizler bükülü sırt üstü yatın, kalçaları sıkarak kalçayı tavana doğru kaldırın, sonra indirin.', homeOk: true },
    { id: 12, category: 'glutes', nameEn: 'Fire Hydrants', nameTr: 'Yangın Musluğu', muscleEn: 'Glutes, Hip Abductors', muscleTr: 'Kalça, Kalça Açıcıları', youtube: 'https://www.youtube.com/embed/La3xYT8ZXHE', descEn: 'Start on hands and knees, lift one leg out to the side keeping knee bent at 90 degrees, then lower.', descTr: 'Eller ve dizler üzerinde başlayın, dizi 90 derece bükülü tutarak bacağı yana kaldırın, sonra indirin.', homeOk: true },
    { id: 13, category: 'glutes', nameEn: 'Donkey Kicks', nameTr: 'Eşek Tekmesi', muscleEn: 'Glutes', muscleTr: 'Kalça', youtube: 'https://www.youtube.com/embed/sFB5qAJE1eA', descEn: 'Start on hands and knees, kick one leg back and up toward ceiling keeping knee bent, then lower.', descTr: 'Eller ve dizler üzerinde başlayın, dizi bükülü tutarak bacağı geriye ve yukarı tekme atın, sonra indirin.', homeOk: true },
    { id: 14, category: 'glutes', nameEn: 'Sumo Squats', nameTr: 'Sumo Squat', muscleEn: 'Inner Thighs, Glutes', muscleTr: 'İç Bacak, Kalça', youtube: 'https://www.youtube.com/embed/9ZuXKqRbT9k', descEn: 'Stand with feet wider than shoulder-width, toes pointing out. Squat down keeping back straight, then stand up.', descTr: 'Ayaklar omuz genişliğinden geniş ve ayak parmakları dışa dönük durun. Düz sırtla çömelin, kalkın.', homeOk: true },
    { id: 15, category: 'glutes', nameEn: 'Hip Thrusts', nameTr: 'Kalça İtişi', muscleEn: 'Glutes, Hamstrings', muscleTr: 'Kalça, Arka Bacak', youtube: 'https://www.youtube.com/embed/Zp26q4BY5HE', descEn: 'Sit with upper back against bench, feet flat on floor. Drive hips up by squeezing glutes until body forms straight line.', descTr: 'Üst sırt banka dayanmış oturun. Kalçaları sıkarak vücut düz çizgi oluşturana kadar kalçayı yukarı itin.', homeOk: true },

    // CARDIO
    { id: 16, category: 'cardio', nameEn: 'High Knees', nameTr: 'Yüksek Diz', muscleEn: 'Legs, Core, Cardio', muscleTr: 'Bacak, Karın, Kardiyo', youtube: 'https://www.youtube.com/embed/oDdkytliOqE', descEn: 'Run in place while lifting knees as high as possible toward chest. Pump arms in running motion.', descTr: 'Dizleri göğse doğru yükselterek yerinde koşun. Kolları koşu hareketinde sallayın.', homeOk: true },
    { id: 17, category: 'cardio', nameEn: 'Jump Rope', nameTr: 'İp Atlama', muscleEn: 'Full Body, Cardio', muscleTr: 'Tüm Vücut, Kardiyo', youtube: 'https://www.youtube.com/embed/FJmRQ5iTXKE', descEn: 'Jump over rope as it passes under feet, using wrists to swing rope. Start slow and increase speed.', descTr: 'İp ayakların altından geçerken üzerinden atlayın. Yavaş başlayın ve hızı artırın.', homeOk: true },
    { id: 18, category: 'cardio', nameEn: 'Box Jumps', nameTr: 'Kutu Atlama', muscleEn: 'Legs, Explosive Power', muscleTr: 'Bacak, Patlayıcı Güç', youtube: 'https://www.youtube.com/embed/NBY9-kTuHEk', descEn: 'Stand in front of sturdy box, jump up onto it landing softly with both feet, step or jump down.', descTr: 'Sağlam kutunun önünde durun, yumuşak iniş yaparak üzerine zıplayın, inin.', homeOk: false },
    { id: 19, category: 'cardio', nameEn: 'Sprint Intervals', nameTr: 'Sprint Aralıkları', muscleEn: 'Legs, Cardio', muscleTr: 'Bacak, Kardiyo', youtube: 'https://www.youtube.com/embed/5ZPM8F2zxXc', descEn: 'Alternate between 20-30 second all-out sprints and 60-90 second recovery walks or jogs.', descTr: '20-30 saniye tam hız sprint ve 60-90 saniye toparlanma yürüyüşü arasında değiştirin.', homeOk: false },
    { id: 20, category: 'cardio', nameEn: 'Skaters', nameTr: 'Kayakçı', muscleEn: 'Legs, Balance, Cardio', muscleTr: 'Bacak, Denge, Kardiyo', youtube: 'https://www.youtube.com/embed/d3LPrhI0v-w', descEn: 'Jump laterally from one foot to the other, swinging arms and landing softly like a speed skater.', descTr: 'Hız patencisi gibi bir ayaktan diğerine yanal zıplayın, kolları sallayın ve yumuşak inin.', homeOk: true },

    // DUMBBELL
    { id: 21, category: 'dumbbell', nameEn: 'Dumbbell Rows', nameTr: 'Dambıl Çekişi', muscleEn: 'Back, Biceps', muscleTr: 'Sırt, Biceps', youtube: 'https://www.youtube.com/embed/pYcpY20QaE8', descEn: 'Bend over with one hand on bench, pull dumbbell up to hip level, lower with control.', descTr: 'Bir el bankta eğilin, dambılı kalça seviyesine çekin, kontrollü indirin.', homeOk: true },
    { id: 22, category: 'dumbbell', nameEn: 'Dumbbell Curls', nameTr: 'Dambıl Curl', muscleEn: 'Biceps', muscleTr: 'Biceps', youtube: 'https://www.youtube.com/embed/ykJmrZ5v0Oo', descEn: 'Stand with dumbbells at sides, curl weights up toward shoulders by bending elbows, lower slowly.', descTr: 'Dambıllar yanlarda durun, dirsekleri bükerek omuzlara doğru kaldırın, yavaşça indirin.', homeOk: true },
    { id: 23, category: 'dumbbell', nameEn: 'Shoulder Press', nameTr: 'Omuz Press', muscleEn: 'Shoulders, Triceps', muscleTr: 'Omuz, Triceps', youtube: 'https://www.youtube.com/embed/qEwKCR5JCog', descEn: 'Hold dumbbells at shoulder level, press straight up overhead, lower with control.', descTr: 'Dambılları omuz seviyesinde tutun, düz yukarı itin, kontrollü indirin.', homeOk: true },
    { id: 24, category: 'dumbbell', nameEn: 'Goblet Squat', nameTr: 'Goblet Squat', muscleEn: 'Legs, Core', muscleTr: 'Bacak, Karın', youtube: 'https://www.youtube.com/embed/MeIiIdhvXT4', descEn: 'Hold single dumbbell vertically at chest, squat down keeping chest up, stand back up.', descTr: 'Tek dambılı göğüste dikey tutun, göğüsü dik tutarak çömelin, kalkın.', homeOk: true },
    { id: 25, category: 'dumbbell', nameEn: 'Tricep Extensions', nameTr: 'Triceps Uzatma', muscleEn: 'Triceps', muscleTr: 'Triceps', youtube: 'https://www.youtube.com/embed/nRiJVZDpdL0', descEn: 'Hold dumbbell overhead with both hands, lower behind head by bending elbows, extend back up.', descTr: 'Dambılı iki elle başın üzerinde tutun, dirsekleri bükerek başın arkasına indirin, tekrar uzatın.', homeOk: true },

    // HOME WORKOUTS
    { id: 26, category: 'home', nameEn: 'Superman', nameTr: 'Süperman', muscleEn: 'Lower Back, Glutes', muscleTr: 'Bel, Kalça', youtube: 'https://www.youtube.com/embed/cc6UVRS7PGE', descEn: 'Lie face down, lift arms and legs off ground simultaneously, hold briefly, lower.', descTr: 'Yüzüstü yatın, kol ve bacakları aynı anda yerden kaldırın, kısa tutun, indirin.', homeOk: true },
    { id: 27, category: 'home', nameEn: 'Bicycle Crunches', nameTr: 'Bisiklet Crunch', muscleEn: 'Abs, Obliques', muscleTr: 'Karın, Yanlar', youtube: 'https://www.youtube.com/embed/9FGilxCbdz8', descEn: 'Lie on back, bring opposite elbow to opposite knee in cycling motion while extending other leg.', descTr: 'Sırt üstü yatın, bisiklet hareketi yaparak karşı dirsek-dizinizi birleştirin.', homeOk: true },
    { id: 28, category: 'home', nameEn: 'Leg Raises', nameTr: 'Bacak Kaldırma', muscleEn: 'Lower Abs', muscleTr: 'Alt Karın', youtube: 'https://www.youtube.com/embed/l4kQd9eWclE', descEn: 'Lie on back with legs straight, lift legs toward ceiling keeping them straight, lower without touching ground.', descTr: 'Sırt üstü yatın, düz bacakları tavana kaldırın, yere değmeden indirin.', homeOk: true },
    { id: 29, category: 'home', nameEn: 'Reverse Lunges', nameTr: 'Ters Lunge', muscleEn: 'Legs, Balance', muscleTr: 'Bacak, Denge', youtube: 'https://www.youtube.com/embed/xrPteyQLGAo', descEn: 'Step backward with one leg, lower back knee toward ground, push back to starting position.', descTr: 'Bir bacakla geriye adım atın, arka dizi yere indirin, başlangıç pozisyonuna dönün.', homeOk: true },
    { id: 30, category: 'home', nameEn: 'Diamond Push-ups', nameTr: 'Elmas Şınav', muscleEn: 'Triceps, Chest', muscleTr: 'Triceps, Göğüs', youtube: 'https://www.youtube.com/embed/J0DnG1_S92I', descEn: 'Push-up with hands together forming diamond shape under chest, targets triceps more.', descTr: 'Eller göğüs altında elmas şekli oluşturarak şınav, tricepsleri daha çok çalıştırır.', homeOk: true },
    { id: 31, category: 'home', nameEn: 'Side Plank', nameTr: 'Yan Plank', muscleEn: 'Obliques, Core', muscleTr: 'Yan Karın, Gövde', youtube: 'https://www.youtube.com/embed/K2VljzCC16g', descEn: 'Lie on side, prop body up on forearm and feet, keep body straight for 30-60 seconds each side.', descTr: 'Yana yatın, ön kol ve ayaklarla vücudu kaldırın, her yan 30-60 saniye tutun.', homeOk: true },
    { id: 32, category: 'home', nameEn: 'Inchworm', nameTr: 'Tırtıl', muscleEn: 'Full Body, Flexibility', muscleTr: 'Tüm Vücut, Esneklik', youtube: 'https://www.youtube.com/embed/ZY2ji_Ho0dA', descEn: 'Bend over, walk hands out to push-up position, then walk feet toward hands, stand and repeat.', descTr: 'Eğilin, elleri şınav pozisyonuna yürütün, ayakları ellere doğru yürütün, kalkın ve tekrarlayın.', homeOk: true }
];

export const dailyWorkouts = {
    en: [
        { name: 'Quick Burn', exercises: [1, 3, 6, 16, 27], duration: '15 min' },
        { name: 'Lower Body Focus', exercises: [6, 7, 11, 14, 8], duration: '20 min' },
        { name: 'Upper Body Strength', exercises: [5, 21, 23, 30, 4], duration: '20 min' },
        { name: 'Core Crusher', exercises: [4, 27, 28, 31, 26], duration: '15 min' },
        { name: 'Cardio Blast', exercises: [1, 16, 17, 20, 3], duration: '20 min' },
        { name: 'Glute Builder', exercises: [11, 12, 13, 14, 15], duration: '25 min' },
        { name: 'Full Body Sunday', exercises: [1, 6, 5, 4, 16, 11], duration: '30 min' }
    ],
    tr: [
        { name: 'Hızlı Yakım', exercises: [1, 3, 6, 16, 27], duration: '15 dk' },
        { name: 'Alt Vücut Odaklı', exercises: [6, 7, 11, 14, 8], duration: '20 dk' },
        { name: 'Üst Vücut Gücü', exercises: [5, 21, 23, 30, 4], duration: '20 dk' },
        { name: 'Karın Kasları', exercises: [4, 27, 28, 31, 26], duration: '15 dk' },
        { name: 'Kardiyo Patlaması', exercises: [1, 16, 17, 20, 3], duration: '20 dk' },
        { name: 'Kalça Yapıcı', exercises: [11, 12, 13, 14, 15], duration: '25 dk' },
        { name: 'Pazar Tam Vücut', exercises: [1, 6, 5, 4, 16, 11], duration: '30 dk' }
    ]
};

// MOTIVATIONAL QUOTES
export const motivations = {
    en: [
        "💪 Your only limit is you. Push harder!",
        "🔥 Every rep counts. Make them all count!",
        "🏆 Champions are made when no one is watching.",
        "⚡ Be stronger than your excuses.",
        "🎯 Focus on progress, not perfection."
    ],
    tr: [
        "💪 Tek limitin sensin. Daha çok çalış!",
        "🔥 Her tekrar önemli. Hepsini değerlendir!",
        "🏆 Şampiyonlar kimse izlemezken yapılır.",
        "⚡ Bahanelerinden güçlü ol.",
        "🎯 Mükemmelliğe değil, ilerlemeye odaklan."
    ]
};

// Helper functions
export function getExercisesByCategory(category) {
    if (category === 'all') return exercises;
    return exercises.filter(ex => ex.category === category);
}

export function getExerciseById(id) {
    return exercises.find(ex => ex.id === id);
}

export function getTodayWorkout(lang = 'en') {
    const dayIndex = new Date().getDay();
    const workouts = dailyWorkouts[lang] || dailyWorkouts.en;
    return workouts[dayIndex] || workouts[0];
}

export function getRandomMotivation(lang = 'en') {
    const quotes = motivations[lang] || motivations.en;
    return quotes[Math.floor(Math.random() * quotes.length)];
}
