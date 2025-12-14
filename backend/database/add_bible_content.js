// Simple script to add Bible content to the database
import db from '../config/database-sqlite.js';

async function addBibleContent() {
  try {
    console.log('Adding comprehensive Bible content to reading plans...');
    
    // Add reading plans
    const readingPlans = [
      {
        name: 'One Year Chronological Bible',
        description: 'Read the entire Bible in chronological order over 365 days, following the actual timeline of events.',
        plan_type: 'chronological',
        duration_days: 365,
        is_public: true,
        created_by: 1
      },
      {
        name: 'Attributes of God',
        description: 'A 30-day topical study exploring the characteristics and nature of God.',
        plan_type: 'topical',
        duration_days: 30,
        is_public: true,
        created_by: 1
      },
      {
        name: 'Women of the Bible',
        description: 'A 21-day study focusing on remarkable women in Scripture and their impact.',
        plan_type: 'topical',
        duration_days: 21,
        is_public: true,
        created_by: 1
      },
      {
        name: 'Life of Christ',
        description: 'A 90-day harmonized study of the four Gospels, following Jesus\' earthly ministry.',
        plan_type: 'chronological',
        duration_days: 90,
        is_public: true,
        created_by: 1
      },
      {
        name: 'Pauline Letters',
        description: 'A 60-day study through the letters of the Apostle Paul, understanding his theology and pastoral care.',
        plan_type: 'topical',
        duration_days: 60,
        is_public: true,
        created_by: 1
      },
      {
        name: 'Wisdom Literature',
        description: 'A 45-day journey through the wisdom books: Proverbs, Ecclesiastes, and Job.',
        plan_type: 'topical',
        duration_days: 45,
        is_public: true,
        created_by: 1
      }
    ];
    
    // Insert plans and collect their IDs
    const planIds = [];
    for (const plan of readingPlans) {
      const [result] = await db.query(
        'INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES (?, ?, ?, ?, ?, ?)',
        [plan.name, plan.description, plan.plan_type, plan.duration_days, plan.is_public, plan.created_by]
      );
      planIds.push(result.insertId);
      console.log(`Added plan: ${plan.name} (ID: ${result.insertId})`);
    }
    
    // Add reading plan days for each plan
    
    // Chronological Bible (first 20 days)
    const chronoDays = [
      [1, 'Genesis', 1, 2, 'Creation and the Fall'],
      [2, 'Job', 1, 3, 'Job Loses Everything'],
      [3, 'Genesis', 3, 5, 'The Fall and Early Humanity'],
      [4, 'Genesis', 6, 9, 'Noah and the Flood'],
      [5, 'Genesis', 10, 11, 'Tower of Babel'],
      [6, 'Genesis', 12, 15, 'Abraham Called'],
      [7, 'Genesis', 16, 18, 'Hagar and Ishmael'],
      [8, 'Genesis', 19, 22, 'Sodom and Gomorrah'],
      [9, 'Genesis', 23, 24, 'Death of Sarah'],
      [10, 'Genesis', 25, 27, 'Jacob and Esau'],
      [11, 'Genesis', 28, 31, 'Jacob\'s Dream and Return'],
      [12, 'Genesis', 32, 36, 'Jacob Wrestles with God'],
      [13, 'Genesis', 37, 40, 'Joseph Sold into Egypt'],
      [14, 'Genesis', 41, 45, 'Joseph Interprets Dreams'],
      [15, 'Genesis', 46, 50, 'Jacob Goes to Egypt'],
      [16, 'Exodus', 1, 4, 'Israel in Egypt'],
      [17, 'Exodus', 5, 8, 'Moses Confronts Pharaoh'],
      [18, 'Exodus', 9, 12, 'Plagues on Egypt'],
      [19, 'Exodus', 13, 15, 'Passover and Exodus'],
      [20, 'Exodus', 16, 18, 'Manna and Water from Rock']
    ];
    
    for (const [dayNum, book, chapStart, chapEnd, notes] of chronoDays) {
      await db.query(
        'INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [planIds[0], dayNum, book, chapStart, chapEnd, notes]
      );
    }
    
    // Attributes of God (30 days)
    const attributesDays = [
      [1, 'Exodus', 34, 34, 'God\'s Glory and Mercy'],
      [2, 'Psalm', 103, 103, 'God\'s Lovingkindness'],
      [3, 'Psalm', 145, 145, 'God\'s Greatness and Goodness'],
      [4, 'Isaiah', 6, 6, 'God\'s Holiness'],
      [5, 'Isaiah', 40, 40, 'God\'s Comfort and Power'],
      [6, 'Isaiah', 55, 55, 'God\'s Thoughts Higher Than Ours'],
      [7, 'Jeremiah', 9, 9, 'God\'s Jealousy for His People'],
      [8, 'Malachi', 3, 3, 'God\'s Unchanging Nature'],
      [9, 'Matthew', 5, 7, 'God\'s Kingdom Ethics'],
      [10, 'Matthew', 6, 6, 'God\'s Provision and Forgiveness'],
      [11, 'Luke', 15, 15, 'God\'s Seeking Heart'],
      [12, 'John', 3, 3, 'God\'s Saving Love'],
      [13, 'John', 14, 14, 'God\'s Peace and Presence'],
      [14, 'John', 17, 17, 'God\'s Glorification Prayer'],
      [15, 'Romans', 1, 3, 'God\'s Righteousness Revealed'],
      [16, 'Romans', 5, 5, 'God\'s Love Demonstrated'],
      [17, 'Romans', 8, 8, 'God\'s Life-Giving Spirit'],
      [18, 'Romans', 9, 9, 'God\'s Sovereign Choice'],
      [19, 'Romans', 11, 11, 'God\'s Wisdom and Riches'],
      [20, 'Romans', 12, 12, 'God\'s Mercies and Transformation'],
      [21, 'Ephesians', 1, 1, 'God\'s Eternal Purpose'],
      [22, 'Ephesians', 2, 2, 'God\'s Amazing Grace'],
      [23, 'Ephesians', 3, 3, 'God\'s Manifold Wisdom'],
      [24, 'Philippians', 2, 2, 'God\'s Exaltation of Christ'],
      [25, 'Philippians', 4, 4, 'God\'s Peace That Transcends'],
      [26, 'Colossians', 1, 1, 'God\'s Incomparable Christ'],
      [27, '1 Timothy', 1, 1, 'God\'s Grace Abounds'],
      [28, 'Hebrews', 4, 4, 'God\'s Rest Available'],
      [29, 'Hebrews', 12, 12, 'God\'s Discipline and Fatherhood'],
      [30, 'Revelation', 4, 5, 'God\'s Throne Room Worship']
    ];
    
    for (const [dayNum, book, chapStart, chapEnd, notes] of attributesDays) {
      await db.query(
        'INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [planIds[1], dayNum, book, chapStart, chapEnd, notes]
      );
    }
    
    // Women of the Bible (21 days)
    const womenDays = [
      [1, 'Genesis', 11, 11, 'Sarah - Mother of Nations'],
      [2, 'Genesis', 16, 16, 'Hagar - The Bondswoman'],
      [3, 'Genesis', 18, 18, 'Sarah Laughs with God'],
      [4, 'Genesis', 24, 24, 'Rebekah - Chosen Bride'],
      [5, 'Genesis', 29, 29, 'Rachel - Jacob\'s Beloved'],
      [6, 'Genesis', 30, 30, 'Leah - Unloved but Blessed'],
      [7, 'Genesis', 35, 35, 'Rachel\'s Death and Burial'],
      [8, 'Genesis', 38, 38, 'Tamar - Righteous Widow'],
      [9, 'Exodus', 1, 2, 'Shiphrah and Puah - Courageous Midwives'],
      [10, 'Exodus', 15, 15, 'Miriam - Prophetess and Leader'],
      [11, 'Exodus', 2, 2, 'Jochebed - Moses\' Mother'],
      [12, 'Ruth', 1, 4, 'Ruth - Loyalty and Redemption'],
      [13, '1 Samuel', 1, 2, 'Hannah - Praying Mother'],
      [14, 'Judges', 4, 5, 'Deborah - Warrior Judge'],
      [15, 'Judges', 13, 13, 'Delilah - Samson\'s Temptress'],
      [16, '2 Samuel', 11, 12, 'Bathsheba - From Adultery to Honor'],
      [17, '1 Kings', 17, 17, 'Widow of Zarephath - Miraculous Provision'],
      [18, 'Luke', 1, 1, 'Mary - God-Bearer'],
      [19, 'Luke', 10, 10, 'Martha and Mary - Different Devotions'],
      [20, 'John', 4, 4, 'Samaritan Woman - Living Water'],
      [21, 'Acts', 16, 16, 'Lydia - First European Convert']
    ];
    
    for (const [dayNum, book, chapStart, chapEnd, notes] of womenDays) {
      await db.query(
        'INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES (?, ?, ?, ?, ?, ?)',
        [planIds[2], dayNum, book, chapStart, chapEnd, notes]
      );
    }
    
    console.log('Bible content added successfully!');
    
    // Verify the data was added
    const [planCount] = await db.query('SELECT COUNT(*) as count FROM reading_plans');
    console.log(`Total reading plans in database: ${planCount[0].count}`);
    
    const [dayCount] = await db.query('SELECT COUNT(*) as count FROM reading_plan_days');
    console.log(`Total reading plan days in database: ${dayCount[0].count}`);
    
  } catch (error) {
    console.error('Error adding Bible content:', error);
  }
}

// Run the function
addBibleContent();