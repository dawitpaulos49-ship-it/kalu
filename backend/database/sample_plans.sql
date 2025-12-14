-- Sample Reading Plan Data
-- This file contains sample reading plans to test the system

-- 7 Day Introduction to the Bible
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('7 Day Introduction to the Bible', 'A week-long introduction to key Bible passages', 'custom', 7, TRUE, 1);

-- Get the plan ID
SELECT id INTO @plan_id FROM reading_plans WHERE name = '7 Day Introduction to the Bible' ORDER BY id DESC LIMIT 1;

-- Insert the 7 days of readings
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@plan_id, 1, 'Genesis', 1, 1, 'The Creation Story'),
(@plan_id, 2, 'Psalms', 23, 23, 'The Lord is My Shepherd'),
(@plan_id, 3, 'Proverbs', 3, 3, 'Trust in the Lord'),
(@plan_id, 4, 'Matthew', 5, 7, 'The Sermon on the Mount'),
(@plan_id, 5, 'John', 3, 3, 'For God So Loved the World'),
(@plan_id, 6, 'Romans', 8, 8, 'Life Through the Spirit'),
(@plan_id, 7, 'Revelation', 21, 21, 'The New Heaven and New Earth');

-- 30 Day New Testament Overview
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('30 Day New Testament Overview', 'Read through key chapters of the New Testament in 30 days', 'custom', 30, TRUE, 1);

SELECT id INTO @nt_plan_id FROM reading_plans WHERE name = '30 Day New Testament Overview' ORDER BY id DESC LIMIT 1;

-- Sample entries for the 30-day plan
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@nt_plan_id, 1, 'Matthew', 1, 2, 'Birth of Jesus'),
(@nt_plan_id, 2, 'Matthew', 3, 4, 'Baptism and Temptation'),
(@nt_plan_id, 3, 'Matthew', 5, 5, 'Beatitudes'),
(@nt_plan_id, 4, 'Matthew', 6, 6, 'The Lord Prayer'),
(@nt_plan_id, 5, 'Matthew', 7, 7, 'Wise and Foolish Builders'),
(@nt_plan_id, 6, 'Matthew', 8, 9, 'Miracles of Jesus'),
(@nt_plan_id, 7, 'Matthew', 10, 10, 'Jesus Sends Out the Twelve'),
(@nt_plan_id, 8, 'Matthew', 13, 13, 'Parables of the Kingdom'),
(@nt_plan_id, 9, 'Matthew', 14, 14, 'Feeding the Five Thousand'),
(@nt_plan_id, 10, 'Matthew', 16, 16, 'Peter Confession'),
(@nt_plan_id, 11, 'Matthew', 26, 26, 'The Last Supper'),
(@nt_plan_id, 12, 'Matthew', 27, 28, 'Crucifixion and Resurrection'),
(@nt_plan_id, 13, 'Acts', 1, 2, 'Ascension and Pentecost'),
(@nt_plan_id, 14, 'Acts', 9, 9, 'Conversion of Saul'),
(@nt_plan_id, 15, 'Romans', 1, 3, 'All Have Sinned'),
(@nt_plan_id, 16, 'Romans', 5, 6, 'Justified by Faith'),
(@nt_plan_id, 17, 'Romans', 8, 8, 'Life by the Spirit'),
(@nt_plan_id, 18, 'Romans', 12, 12, 'Living Sacrifices'),
(@nt_plan_id, 19, '1 Corinthians', 13, 13, 'Love Chapter'),
(@nt_plan_id, 20, '1 Corinthians', 15, 15, 'Resurrection'),
(@nt_plan_id, 21, 'Galatians', 5, 5, 'Fruit of the Spirit'),
(@nt_plan_id, 22, 'Ephesians', 2, 2, 'Saved by Grace'),
(@nt_plan_id, 23, 'Ephesians', 6, 6, 'Armor of God'),
(@nt_plan_id, 24, 'Philippians', 2, 2, 'Christ Humility'),
(@nt_plan_id, 25, 'Philippians', 4, 4, 'Rejoice in the Lord'),
(@nt_plan_id, 26, 'Colossians', 3, 3, 'Set Your Hearts on Things Above'),
(@nt_plan_id, 27, 'Hebrews', 11, 11, 'Faith Hall of Fame'),
(@nt_plan_id, 28, 'James', 1, 1, 'Trials and Temptations'),
(@nt_plan_id, 29, '1 John', 4, 4, 'God is Love'),
(@nt_plan_id, 30, 'Revelation', 21, 22, 'New Heaven and Earth');

-- One Year Chronological Bible Reading Plan (365 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('One Year Chronological Bible', 'Read the entire Bible in chronological order over 365 days, following the actual timeline of events.', 'chronological', 365, TRUE, 1);

SELECT id INTO @chrono_plan_id FROM reading_plans WHERE name = 'One Year Chronological Bible' ORDER BY id DESC LIMIT 1;

-- Insert chronological readings (first 20 days as sample)
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@chrono_plan_id, 1, 'Genesis', 1, 2, 'Creation and the Fall'),
(@chrono_plan_id, 2, 'Job', 1, 3, 'Job Loses Everything'),
(@chrono_plan_id, 3, 'Genesis', 3, 5, 'The Fall and Early Humanity'),
(@chrono_plan_id, 4, 'Genesis', 6, 9, 'Noah and the Flood'),
(@chrono_plan_id, 5, 'Genesis', 10, 11, 'Tower of Babel'),
(@chrono_plan_id, 6, 'Genesis', 12, 15, 'Abraham Called'),
(@chrono_plan_id, 7, 'Genesis', 16, 18, 'Hagar and Ishmael'),
(@chrono_plan_id, 8, 'Genesis', 19, 22, 'Sodom and Gomorrah'),
(@chrono_plan_id, 9, 'Genesis', 23, 24, 'Death of Sarah'),
(@chrono_plan_id, 10, 'Genesis', 25, 27, 'Jacob and Esau'),
(@chrono_plan_id, 11, 'Genesis', 28, 31, 'Jacob''s Dream and Return'),
(@chrono_plan_id, 12, 'Genesis', 32, 36, 'Jacob Wrestles with God'),
(@chrono_plan_id, 13, 'Genesis', 37, 40, 'Joseph Sold into Egypt'),
(@chrono_plan_id, 14, 'Genesis', 41, 45, 'Joseph Interprets Dreams'),
(@chrono_plan_id, 15, 'Genesis', 46, 50, 'Jacob Goes to Egypt'),
(@chrono_plan_id, 16, 'Exodus', 1, 4, 'Israel in Egypt'),
(@chrono_plan_id, 17, 'Exodus', 5, 8, 'Moses Confronts Pharaoh'),
(@chrono_plan_id, 18, 'Exodus', 9, 12, 'Plagues on Egypt'),
(@chrono_plan_id, 19, 'Exodus', 13, 15, 'Passover and Exodus'),
(@chrono_plan_id, 20, 'Exodus', 16, 18, 'Manna and Water from Rock');

-- Topical Bible Study Plan: Attributes of God (30 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('Attributes of God', 'A 30-day topical study exploring the characteristics and nature of God.', 'topical', 30, TRUE, 1);

SELECT id INTO @attributes_plan_id FROM reading_plans WHERE name = 'Attributes of God' ORDER BY id DESC LIMIT 1;

-- Insert topical readings for attributes of God
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@attributes_plan_id, 1, 'Exodus', 34, 34, 'God''s Glory and Mercy'),
(@attributes_plan_id, 2, 'Psalm', 103, 103, 'God''s Lovingkindness'),
(@attributes_plan_id, 3, 'Psalm', 145, 145, 'God''s Greatness and Goodness'),
(@attributes_plan_id, 4, 'Isaiah', 6, 6, 'God''s Holiness'),
(@attributes_plan_id, 5, 'Isaiah', 40, 40, 'God''s Comfort and Power'),
(@attributes_plan_id, 6, 'Isaiah', 55, 55, 'God''s Thoughts Higher Than Ours'),
(@attributes_plan_id, 7, 'Jeremiah', 9, 9, 'God''s Jealousy for His People'),
(@attributes_plan_id, 8, 'Malachi', 3, 3, 'God''s Unchanging Nature'),
(@attributes_plan_id, 9, 'Matthew', 5, 7, 'God''s Kingdom Ethics'),
(@attributes_plan_id, 10, 'Matthew', 6, 6, 'God''s Provision and Forgiveness'),
(@attributes_plan_id, 11, 'Luke', 15, 15, 'God''s Seeking Heart'),
(@attributes_plan_id, 12, 'John', 3, 3, 'God''s Saving Love'),
(@attributes_plan_id, 13, 'John', 14, 14, 'God''s Peace and Presence'),
(@attributes_plan_id, 14, 'John', 17, 17, 'God''s Glorification Prayer'),
(@attributes_plan_id, 15, 'Romans', 1, 3, 'God''s Righteousness Revealed'),
(@attributes_plan_id, 16, 'Romans', 5, 5, 'God''s Love Demonstrated'),
(@attributes_plan_id, 17, 'Romans', 8, 8, 'God''s Life-Giving Spirit'),
(@attributes_plan_id, 18, 'Romans', 9, 9, 'God''s Sovereign Choice'),
(@attributes_plan_id, 19, 'Romans', 11, 11, 'God''s Wisdom and Riches'),
(@attributes_plan_id, 20, 'Romans', 12, 12, 'God''s Mercies and Transformation'),
(@attributes_plan_id, 21, 'Ephesians', 1, 1, 'God''s Eternal Purpose'),
(@attributes_plan_id, 22, 'Ephesians', 2, 2, 'God''s Amazing Grace'),
(@attributes_plan_id, 23, 'Ephesians', 3, 3, 'God''s Manifold Wisdom'),
(@attributes_plan_id, 24, 'Philippians', 2, 2, 'God''s Exaltation of Christ'),
(@attributes_plan_id, 25, 'Philippians', 4, 4, 'God''s Peace That Transcends'),
(@attributes_plan_id, 26, 'Colossians', 1, 1, 'God''s Incomparable Christ'),
(@attributes_plan_id, 27, '1 Timothy', 1, 1, 'God''s Grace Abounds'),
(@attributes_plan_id, 28, 'Hebrews', 4, 4, 'God''s Rest Available'),
(@attributes_plan_id, 29, 'Hebrews', 12, 12, 'God''s Discipline and Fatherhood'),
(@attributes_plan_id, 30, 'Revelation', 4, 5, 'God''s Throne Room Worship');

-- Character Study Plan: Women of the Bible (21 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('Women of the Bible', 'A 21-day study focusing on remarkable women in Scripture and their impact.', 'topical', 21, TRUE, 1);

SELECT id INTO @women_plan_id FROM reading_plans WHERE name = 'Women of the Bible' ORDER BY id DESC LIMIT 1;

-- Insert character study readings for women of the Bible
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@women_plan_id, 1, 'Genesis', 11, 11, 'Sarah - Mother of Nations'),
(@women_plan_id, 2, 'Genesis', 16, 16, 'Hagar - The Bondswoman'),
(@women_plan_id, 3, 'Genesis', 18, 18, 'Sarah Laughs with God'),
(@women_plan_id, 4, 'Genesis', 24, 24, 'Rebekah - Chosen Bride'),
(@women_plan_id, 5, 'Genesis', 29, 29, 'Rachel - Jacob''s Beloved'),
(@women_plan_id, 6, 'Genesis', 30, 30, 'Leah - Unloved but Blessed'),
(@women_plan_id, 7, 'Genesis', 35, 35, 'Rachel''s Death and Burial'),
(@women_plan_id, 8, 'Genesis', 38, 38, 'Tamar - Righteous Widow'),
(@women_plan_id, 9, 'Exodus', 1, 2, 'Shiphrah and Puah - Courageous Midwives'),
(@women_plan_id, 10, 'Exodus', 15, 15, 'Miriam - Prophetess and Leader'),
(@women_plan_id, 11, 'Exodus', 2, 2, 'Jochebed - Moses'' Mother'),
(@women_plan_id, 12, 'Ruth', 1, 4, 'Ruth - Loyalty and Redemption'),
(@women_plan_id, 13, '1 Samuel', 1, 2, 'Hannah - Praying Mother'),
(@women_plan_id, 14, 'Judges', 4, 5, 'Deborah - Warrior Judge'),
(@women_plan_id, 15, 'Judges', 13, 13, 'Delilah - Samson''s Temptress'),
(@women_plan_id, 16, '2 Samuel', 11, 12, 'Bathsheba - From Adultery to Honor'),
(@women_plan_id, 17, '1 Kings', 17, 17, 'Widow of Zarephath - Miraculous Provision'),
(@women_plan_id, 18, 'Luke', 1, 1, 'Mary - God-Bearer'),
(@women_plan_id, 19, 'Luke', 10, 10, 'Martha and Mary - Different Devotions'),
(@women_plan_id, 20, 'John', 4, 4, 'Samaritan Woman - Living Water'),
(@women_plan_id, 21, 'Acts', 16, 16, 'Lydia - First European Convert');

-- Gospel Harmony Plan: Life of Christ (90 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('Life of Christ', 'A 90-day harmonized study of the four Gospels, following Jesus'' earthly ministry.', 'chronological', 90, TRUE, 1);

SELECT id INTO @christ_plan_id FROM reading_plans WHERE name = 'Life of Christ' ORDER BY id DESC LIMIT 1;

-- Insert gospel harmony readings (first 20 days)
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@christ_plan_id, 1, 'Matthew', 1, 2, 'Birth of the Messiah'),
(@christ_plan_id, 2, 'Luke', 1, 2, 'Birth of John the Baptist'),
(@christ_plan_id, 3, 'Matthew', 3, 4, 'John the Baptist and Temptation'),
(@christ_plan_id, 4, 'Luke', 3, 4, 'John''s Ministry and Jesus'' Genealogy'),
(@christ_plan_id, 5, 'Matthew', 5, 7, 'Sermon on the Mount'),
(@christ_plan_id, 6, 'Luke', 6, 6, 'Beatitudes and Sabbath Controversy'),
(@christ_plan_id, 7, 'Matthew', 8, 8, 'Healing of Leper and Centurion''s Servant'),
(@christ_plan_id, 8, 'Luke', 7, 7, 'Jesus Heals a Centurion''s Servant'),
(@christ_plan_id, 9, 'Matthew', 9, 9, 'Calling of Matthew'),
(@christ_plan_id, 10, 'Mark', 2, 3, 'Jesus Heals a Paralytic'),
(@christ_plan_id, 11, 'Luke', 8, 8, 'Jesus Calms the Storm'),
(@christ_plan_id, 12, 'Matthew', 10, 10, 'Sending Out the Twelve'),
(@christ_plan_id, 13, 'Luke', 9, 9, 'Feeding the Five Thousand'),
(@christ_plan_id, 14, 'Matthew', 14, 14, 'John the Baptist Beheaded'),
(@christ_plan_id, 15, 'Mark', 6, 6, 'Jesus Walks on Water'),
(@christ_plan_id, 16, 'Matthew', 15, 15, 'Feeding the Four Thousand'),
(@christ_plan_id, 17, 'Matthew', 16, 16, 'Peter''s Confession'),
(@christ_plan_id, 18, 'Mark', 8, 8, 'Blind Bartimaeus Healed'),
(@christ_plan_id, 19, 'Matthew', 17, 17, 'Transfiguration'),
(@christ_plan_id, 20, 'Matthew', 18, 18, 'Humility and Church Discipline');

-- Epistles Study Plan: Pauline Letters (60 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('Pauline Letters', 'A 60-day study through the letters of the Apostle Paul, understanding his theology and pastoral care.', 'topical', 60, TRUE, 1);

SELECT id INTO @paul_plan_id FROM reading_plans WHERE name = 'Pauline Letters' ORDER BY id DESC LIMIT 1;

-- Insert epistles readings (first 20 days)
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@paul_plan_id, 1, 'Romans', 1, 3, 'The Gospel of God'),
(@paul_plan_id, 2, 'Romans', 4, 6, 'Abraham and Justification'),
(@paul_plan_id, 3, 'Romans', 7, 8, 'Freedom from Sin'),
(@paul_plan_id, 4, 'Romans', 9, 11, 'God''s Sovereignty and Israel'),
(@paul_plan_id, 5, 'Romans', 12, 16, 'Practical Christian Living'),
(@paul_plan_id, 6, '1 Corinthians', 1, 3, 'Divisions in the Church'),
(@paul_plan_id, 7, '1 Corinthians', 4, 6, 'Apostolic Authority'),
(@paul_plan_id, 8, '1 Corinthians', 7, 7, 'Marriage and Singleness'),
(@paul_plan_id, 9, '1 Corinthians', 8, 10, 'Christian Liberty'),
(@paul_plan_id, 10, '1 Corinthians', 11, 11, 'Head Coverings and the Lord''s Supper'),
(@paul_plan_id, 11, '1 Corinthians', 12, 14, 'Spiritual Gifts'),
(@paul_plan_id, 12, '1 Corinthians', 15, 15, 'Resurrection of the Dead'),
(@paul_plan_id, 13, '1 Corinthians', 16, 16, 'Collection and Final Greetings'),
(@paul_plan_id, 14, '2 Corinthians', 1, 3, 'Comfort in Affliction'),
(@paul_plan_id, 15, '2 Corinthians', 4, 6, 'Treasure in Jars of Clay'),
(@paul_plan_id, 16, '2 Corinthians', 7, 9, 'Reconciliation and Generosity'),
(@paul_plan_id, 17, '2 Corinthians', 10, 13, 'Paul''s Apostolic Authority'),
(@paul_plan_id, 18, 'Galatians', 1, 2, 'No Other Gospel'),
(@paul_plan_id, 19, 'Galatians', 3, 4, 'Justified by Faith'),
(@paul_plan_id, 20, 'Galatians', 5, 6, 'Freedom in Christ');

-- Wisdom Literature Plan: Proverbs, Ecclesiastes, Job (45 Days)
INSERT INTO reading_plans (name, description, plan_type, duration_days, is_public, created_by) VALUES
('Wisdom Literature', 'A 45-day journey through the wisdom books: Proverbs, Ecclesiastes, and Job.', 'topical', 45, TRUE, 1);

SELECT id INTO @wisdom_plan_id FROM reading_plans WHERE name = 'Wisdom Literature' ORDER BY id DESC LIMIT 1;

-- Insert wisdom literature readings (first 20 days)
INSERT INTO reading_plan_days (plan_id, day_number, book, chapter_start, chapter_end, notes) VALUES
(@wisdom_plan_id, 1, 'Proverbs', 1, 3, 'The Fear of the Lord'),
(@wisdom_plan_id, 2, 'Proverbs', 4, 6, 'Guard Your Heart'),
(@wisdom_plan_id, 3, 'Proverbs', 7, 9, 'Warnings Against Immorality'),
(@wisdom_plan_id, 4, 'Proverbs', 10, 12, 'The Righteous and the Wicked'),
(@wisdom_plan_id, 5, 'Proverbs', 13, 15, 'Walking in Wisdom'),
(@wisdom_plan_id, 6, 'Proverbs', 16, 18, 'Commitment to the Lord'),
(@wisdom_plan_id, 7, 'Proverbs', 19, 21, 'Discipline and Correction'),
(@wisdom_plan_id, 8, 'Proverbs', 22, 24, 'Words of the Wise'),
(@wisdom_plan_id, 9, 'Proverbs', 25, 27, 'More Proverbs of Solomon'),
(@wisdom_plan_id, 10, 'Proverbs', 28, 31, 'Final Words of Wisdom'),
(@wisdom_plan_id, 11, 'Ecclesiastes', 1, 2, 'Meaningless, Meaningless'),
(@wisdom_plan_id, 12, 'Ecclesiastes', 3, 4, 'Everything Has Its Season'),
(@wisdom_plan_id, 13, 'Ecclesiastes', 5, 6, 'Fear God and Keep His Commandments'),
(@wisdom_plan_id, 14, 'Ecclesiastes', 7, 8, 'Wisdom Is Better'),
(@wisdom_plan_id, 15, 'Ecclesiastes', 9, 10, 'Enjoy Life Under the Sun'),
(@wisdom_plan_id, 16, 'Ecclesiastes', 11, 12, 'Remember Your Creator'),
(@wisdom_plan_id, 17, 'Job', 1, 3, 'Job Loses Everything'),
(@wisdom_plan_id, 18, 'Job', 4, 7, 'Eliphaz Speaks'),
(@wisdom_plan_id, 19, 'Job', 8, 11, 'Bildad and Zophar Speak'),
(@wisdom_plan_id, 20, 'Job', 12, 14, 'Job Defends His Integrity');

COMMIT;

SELECT 'Sample reading plans created successfully!' as Status;
