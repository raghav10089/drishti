import { Planet } from '../../engine/types';

/**
 * Vedic astrology interpretations for each planet in each of the 12 houses.
 * 108 unique entries covering all 9 Navagraha × 12 Bhavas.
 */
export const planetInHouseText: Record<Planet, Record<number, string>> = {
    [Planet.Sun]: {
        1: "Sun in the 1st House gives you a strong, radiant personality. You are a natural leader with high vitality, though you must guard against ego. Your constitution is robust and you command attention in any room.",
        2: "Sun in the 2nd House brings focus to wealth and family lineage. You likely earn through authority or government connections. Your speech carries weight and you value financial independence.",
        3: "Sun in the 3rd House makes you courageous and an authoritative communicator. You take bold initiatives, excel in writing or media, and have a natural command over younger siblings.",
        4: "Sun in the 4th House focuses your energy on home and emotional security. You may have a strong connection to your father or seek property ownership. Inner peace comes through accomplishment.",
        5: "Sun in the 5th House blesses you with creativity and intelligence. You naturally attract attention, thrive in the spotlight, and may excel in speculation, politics, or education.",
        6: "Sun in the 6th House makes you an excellent problem solver who triumphs over adversaries. You excel in service or health sectors and often overcome obstacles through sheer willpower.",
        7: "Sun in the 7th House can bring power struggles in relationships. You seek a partner who is authoritative or high-status. Business partnerships may dominate personal needs.",
        8: "Sun in the 8th House gives you profound transformative energy. You are drawn to the hidden, occult, or investigative fields. Sudden gains through inheritance or insurance are possible.",
        9: "Sun in the 9th House makes you principled and philosophically inclined. You may find success in teaching, law, or travel. Your father is an important figure in shaping your worldview.",
        10: "Sun in the 10th House is exceptionally strong. You are destined for career success, public recognition, and authoritative roles. Government, administration, or leadership positions suit you well.",
        11: "Sun in the 11th House connects you with powerful social circles and large networks. Your ambitions are usually fulfilled through influential connections and your natural leadership draws allies.",
        12: "Sun in the 12th House pulls your ego inward. You find strength in solitude, spirituality, and behind-the-scenes work. Foreign lands may play a significant role in your life."
    },
    [Planet.Moon]: {
        1: "Moon in the 1st House makes you deeply empathetic, receptive, and emotionally expressive. Your mood often dictates your environment. You have a nurturing presence that attracts others naturally.",
        2: "Moon in the 2nd House indicates fluctuating wealth and a strong emotional attachment to your possessions. Your voice may be soothing, and family life is central to your emotional wellbeing.",
        3: "Moon in the 3rd House gives you a highly imaginative and communicative mind. You connect with others through shared feelings and have artistic talent in writing, music, or storytelling.",
        4: "Moon in the 4th House is very comfortable. You have a profound need for a nurturing home environment and strong ties to your mother. Real estate and vehicles bring you happiness.",
        5: "Moon in the 5th House grants emotional creativity and romanticism. You pour your feelings into your children or creative projects. You have natural empathy and emotional intelligence.",
        6: "Moon in the 6th House can cause emotional stress related to daily work or health. However, it makes you a dedicated healer or servant to others, especially in nursing or therapy.",
        7: "Moon in the 7th House indicates a deep need for emotional connection in partnerships. Your relationships may experience many phases, reflecting the waxing and waning of lunar cycles.",
        8: "Moon in the 8th House brings intense, transformative emotional experiences. You are highly intuitive, possibly psychic, and drawn to exploring the mysteries of life and death.",
        9: "Moon in the 9th House makes you emotionally fulfilled by travel, higher learning, and spiritual exploration. You have a philosophical bent of mind and respect for diverse cultures.",
        10: "Moon in the 10th House suggests a public career serving the masses. Your public image may fluctuate, but your ability to connect emotionally with people shapes your professional success.",
        11: "Moon in the 11th House makes you emotionally invested in your friendships and social causes. You seek a sense of community and your income may fluctuate based on social connections.",
        12: "Moon in the 12th House gives a highly sensitive, withdrawing nature. You process your emotions best in solitude and dreams. Meditation and spiritual practices bring profound inner peace."
    },
    [Planet.Mars]: {
        1: "Mars in the 1st House produces a bold, athletic, and competitive personality. You are a natural fighter with tremendous physical energy. Leadership comes instinctively, though temperament needs channeling.",
        2: "Mars in the 2nd House creates a direct, sometimes harsh speech pattern. You are aggressive about earning wealth and protecting family. Dietary discipline and financial planning are important.",
        3: "Mars in the 3rd House makes you remarkably courageous and physically active. You excel in sports, military, or any field requiring initiative. Siblings may be a source of both support and rivalry.",
        4: "Mars in the 4th House brings disruptions to domestic peace if unmanaged. You may frequently change residences or renovate. Strong attachment to land, property, and vehicles exists.",
        5: "Mars in the 5th House gives dynamic creative energy and a competitive spirit in academics. You may have strong-willed children. Speculation and risk-taking come naturally to you.",
        6: "Mars in the 6th House is very powerful — you crush competition and overcome enemies effortlessly. Excellent placement for military, surgery, law enforcement, or competitive endeavors.",
        7: "Mars in the 7th House indicates a passionate but volatile marriage. You need a partner who matches your intensity. Business partnerships benefit from your drive and negotiation skills.",
        8: "Mars in the 8th House gives deep transformative power and interest in occult sciences. There may be sudden events, surgeries, or inheritance. Your resilience in crisis situations is extraordinary.",
        9: "Mars in the 9th House makes you a passionate believer and fighter for your principles. You may travel to challenging destinations or take bold philosophical stances.",
        10: "Mars in the 10th House drives you to the top of your career through sheer determination. Engineering, technology, military, surgery, and sports are excellent career paths for you.",
        11: "Mars in the 11th House fulfills your ambitions through strategic action and powerful alliances. Your social circle includes warriors, athletes, and high-energy achievers.",
        12: "Mars in the 12th House channels your energy inward. You may work behind the scenes, in hospitals, prisons, or foreign lands. Suppressed anger needs a healthy outlet through exercise or meditation."
    },
    [Planet.Mercury]: {
        1: "Mercury in the 1st House blesses you with sharp intellect, eloquence, and youthful appearance. You are an effective communicator, quick thinker, and naturally curious about everything.",
        2: "Mercury in the 2nd House makes you an excellent speaker, writer, or businessperson. You have talent for commercial ventures and your wealth grows through communication, trade, or education.",
        3: "Mercury in the 3rd House is strongest here — you are a born communicator, writer, and networker. Skill in technology, media, marketing, or short-distance travel is highlighted.",
        4: "Mercury in the 4th House indicates an intellectually stimulating home environment. You may work from home, have many books, or pursue education throughout life. Real estate dealings are favorable.",
        5: "Mercury in the 5th House gives analytical creativity and strong academic ability. You approach romance intellectually and may have bright, communicative children. Stock trading can be profitable.",
        6: "Mercury in the 6th House makes you excellent at solving problems analytically. You thrive in healthcare analytics, accounting, or legal dispute resolution. Detail-oriented work suits you.",
        7: "Mercury in the 7th House indicates a communicative, intellectually compatible partnership. You may marry someone younger or in a business/communications field. Diplomacy is your strength.",
        8: "Mercury in the 8th House gives research ability and interest in hidden knowledge. You excel in investigation, psychology, data analysis, or financial auditing. Your mind probes deep mysteries.",
        9: "Mercury in the 9th House creates a natural scholar and teacher. You excel in higher education, publishing, or philosophy. Foreign languages and cultural exchange come easily to you.",
        10: "Mercury in the 10th House brings career success through communication, technology, or commerce. Writing, journalism, IT, accounting, and teaching are excellent professional paths.",
        11: "Mercury in the 11th House expands your social network through intellectual connections. You earn through ideas, consulting, or technology. Friendships are stimulating and diverse.",
        12: "Mercury in the 12th House turns your mind inward. You may excel in research, writing in solitude, or work in foreign countries. Dreams can be vivid and analytically rich."
    },
    [Planet.Jupiter]: {
        1: "Jupiter in the 1st House gives you an optimistic, wise, and generous personality. You are naturally respected, have good health, and attract good fortune. Your presence uplifts others.",
        2: "Jupiter in the 2nd House makes you wealthy through honest means. Your speech is wise and persuasive. Family life is harmonious and you may accumulate knowledge, gold, or financial assets.",
        3: "Jupiter in the 3rd House expands your communication abilities. You are a natural counselor, writer, or advisor. Your courage is guided by wisdom rather than impulse.",
        4: "Jupiter in the 4th House brings domestic happiness, a comfortable home, and strong inner contentment. You may own large properties and have a deeply spiritual family environment.",
        5: "Jupiter in the 5th House is one of the finest placements — it bestows exceptional intelligence, wise children, spiritual inclination, and past-life merit that manifests as good luck.",
        6: "Jupiter in the 6th House helps you overcome obstacles through wisdom and righteousness. You may work in law, healthcare, or social service. Your generosity inspires loyalty from subordinates.",
        7: "Jupiter in the 7th House brings a wise, cultured, and supportive spouse. Your partnerships are based on mutual respect and shared values. Business collaborations tend to be profitable.",
        8: "Jupiter in the 8th House protects you during crises and grants longevity. You may inherit wealth or benefit from insurance. Deep spiritual transformation and occult knowledge are likely.",
        9: "Jupiter in the 9th House is in its own house — the most auspicious placement. You are deeply religious, fortunate, and guided by dharma. Teaching, mentoring, and philosophy define your life.",
        10: "Jupiter in the 10th House brings professional success in counseling, education, law, or finance. You are respected in your career and may hold positions of moral authority.",
        11: "Jupiter in the 11th House blesses you with wealthy friends, fulfilled desires, and large social networks. Your earnings are substantial and you benefit from noble associations.",
        12: "Jupiter in the 12th House gives spiritual liberation and comfort in foreign lands. You are charitable, detached from materialism, and find profound peace through meditation and service."
    },
    [Planet.Venus]: {
        1: "Venus in the 1st House blesses you with physical beauty, charm, and artistic sensibility. You attract love effortlessly is naturally diplomatic, refined, and socially graceful.",
        2: "Venus in the 2nd House indicates wealth through arts, entertainment, or luxury goods. Your voice is melodious, your food habits refined, and your family life is generally harmonious.",
        3: "Venus in the 3rd House gives artistic talent in communication — music, writing, or design. You have pleasant relationships with siblings and enjoy short artistic journeys.",
        4: "Venus in the 4th House brings a beautiful, comfortable home with aesthetic furnishings. You have a loving mother and enjoy vehicles, luxury, and emotional contentment.",
        5: "Venus in the 5th House blesses you with romantic charm and creative genius. Love affairs are central to your life. You may have talented, attractive children.",
        6: "Venus in the 6th House can create challenges in relationships due to health or work stress. However, it gives talent in healthcare aesthetics, fashion, or beauty industries.",
        7: "Venus in the 7th House is one of the best placements for marriage — it brings an attractive, loving, and compatible spouse. Business partnerships are also highly favorable.",
        8: "Venus in the 8th House gives sexual magnetism, interest in tantric arts, and possible gains through partnership. Transformation through relationships is a core life theme.",
        9: "Venus in the 9th House makes you cultured, well-traveled, and drawn to refined philosophies, art, and international aesthetics. Your spiritual path is through beauty and devotion.",
        10: "Venus in the 10th House brings career success in fashion, entertainment, diplomacy, hospitality, or any field involving beauty. You are popular and well-liked professionally.",
        11: "Venus in the 11th House fulfills your desires for luxury, pleasure, and social connection. Your friend circle includes artists, musicians, and cultured individuals. Financial gains are steady.",
        12: "Venus in the 12th House indicates pleasures in seclusion, foreign romance, or spiritual devotion. You find love in distant lands and have refined, private aesthetic sensibilities."
    },
    [Planet.Saturn]: {
        1: "Saturn in the 1st House gives a serious, disciplined, and mature personality from an early age. Life teaches through challenges, building resilience, patience, and stoic wisdom over time.",
        2: "Saturn in the 2nd House may delay wealth accumulation but ensures stability through hard work. Your speech is measured and deliberate. Family duties weigh heavily on you.",
        3: "Saturn in the 3rd House gives you extraordinary perseverance and practical communication skills. You may be slow to start but achieve mastery through sustained effort and discipline.",
        4: "Saturn in the 4th House may restrict early domestic happiness but builds strong foundations over time. Real estate gains come later in life. Your emotional maturity deepens with age.",
        5: "Saturn in the 5th House delays gratification in creativity, romance, and children. However, it bestows strategic intelligence, disciplined learning, and eventual mastery in your chosen field.",
        6: "Saturn in the 6th House is powerful — you systematically defeat enemies and disease through persistence. Excellent placement for law, governance, manual labor, or healthcare administration.",
        7: "Saturn in the 7th House may delay marriage or bring an older, more serious spouse. Partnerships are built on duty and responsibility. Long-term commitments ultimately prove rewarding.",
        8: "Saturn in the 8th House grants longevity and deep interest in metaphysics. Life's transformations come slowly but profoundly. You develop expertise in management of shared resources.",
        9: "Saturn in the 9th House makes you a practical philosopher who values tradition and structured learning. Your father may be strict. Long-distance travel is purposeful, not frivolous.",
        10: "Saturn in the 10th House is exceptionally strong — it brings career success through relentless effort. You may rise slowly but reach the very top. Government, engineering, and law suit you.",
        11: "Saturn in the 11th House fulfills desires through patient, long-term planning. Your older friends and networks are reliable. Income may come from structured industries or organizations.",
        12: "Saturn in the 12th House can indicate periods of isolation or foreign residence. Spiritual growth comes through suffering and detachment. Service to the underprivileged brings karmic resolution."
    },
    [Planet.Rahu]: {
        1: "Rahu in the 1st House gives an unconventional, magnetic personality. You are driven by worldly ambitions and may appear different from your cultural background. Innovation defines your path.",
        2: "Rahu in the 2nd House creates unusual wealth patterns — sudden gains or losses. Your speech may be unconventional. You may accumulate wealth through foreign connections or technology.",
        3: "Rahu in the 3rd House makes you a fearless communicator and risk-taker. You excel in media, technology, or unconventional business. Relationships with siblings may be complex.",
        4: "Rahu in the 4th House creates restlessness at home. You may live away from your birthplace or have an unusual family structure. Property in foreign lands is possible.",
        5: "Rahu in the 5th House gives unconventional intelligence and creative genius. You may be drawn to technology, cinema, or speculative ventures. Children may have unique characteristics.",
        6: "Rahu in the 6th House is powerful — you overcome enemies through cunning and unconventional strategies. Success in healthcare technology, foreign service disputes, or competitive fields.",
        7: "Rahu in the 7th House may bring a spouse from a different culture or background. Partnerships are intense and transformative. Avoid deception in relationships for best results.",
        8: "Rahu in the 8th House gives deep fascination with the occult, mysteries, and transformation. Sudden events shape your life. Research in hidden sciences or alternative medicine draws you.",
        9: "Rahu in the 9th House challenges traditional beliefs and pushes you toward unconventional philosophies. Foreign travel and multicultural experiences are central to your spiritual growth.",
        10: "Rahu in the 10th House drives you toward fame and worldly power. You may rise suddenly in career through technology, media, or politics. Your professional path is unconventional but impactful.",
        11: "Rahu in the 11th House powerfully fulfills desires and ambitions through large networks. You gain through foreign connections, technology, and masses. This is one of Rahu's best positions.",
        12: "Rahu in the 12th House indicates spiritual seeking through unconventional paths. Foreign residence is likely. You may have vivid dreams, psychic experiences, or interest in alternative healing."
    },
    [Planet.Ketu]: {
        1: "Ketu in the 1st House gives a spiritual, detached personality with innate wisdom. You may feel disconnected from your body or worldly identity. Past-life skills manifest naturally.",
        2: "Ketu in the 2nd House creates detachment from family and accumulated wealth. Your speech may be cryptic or unconventional. Spiritual knowledge matters more to you than material possessions.",
        3: "Ketu in the 3rd House gives instinctive courage and unconventional communication. You may have psychic abilities or interest in mystical arts. Technical and esoteric skills come naturally.",
        4: "Ketu in the 4th House creates emotional detachment from home and mother. You find peace in spiritual practices rather than material comfort. Sudden changes in residence are possible.",
        5: "Ketu in the 5th House gives spiritual intelligence and past-life merit. You may be gifted in mathematics, healing, or meditation. Romance takes an unconventional or karmic shape.",
        6: "Ketu in the 6th House helps you overcome enemies and diseases through spiritual means. You may have natural healing abilities. Debts resolve mysteriously. Service is selfless.",
        7: "Ketu in the 7th House creates detachment in partnerships. Relationships may be karmic in nature. Your spouse might be spiritual or unconventional. Inner completeness matters more than partnership.",
        8: "Ketu in the 8th House is very powerful spiritually — it gives deep mystical knowledge, psychic ability, and fearlessness about death. You may have natural talent in Jyotish or tantra.",
        9: "Ketu in the 9th House gives innate spiritual wisdom without needing formal education. You may reject organized religion in favor of direct spiritual experience. Your guru is within.",
        10: "Ketu in the 10th House creates detachment from career ambitions. You may change professions or work in unconventional fields. Spiritual service may replace worldly achievement.",
        11: "Ketu in the 11th House reduces material desires and worldly ambitions. Your gains come unexpectedly and often through spiritual or charitable activities. Quality over quantity in friendships.",
        12: "Ketu in the 12th House is the most spiritually powerful placement — it grants moksha (liberation). You are naturally drawn to meditation, retreat, and transcendence. Past-life wisdom is strong."
    },
};
