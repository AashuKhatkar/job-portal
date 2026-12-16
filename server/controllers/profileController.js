import CandidateProfile from '../models/CandidateProfile.js';

// GET /api/profile
export const getMyProfile = async (req, res) => {
    try {
        let profile = await CandidateProfile.findOne({ userId: req.user._id });
        if (!profile) {
            profile = await CandidateProfile.create({
                userId: req.user._id,
                headline: 'Candidate',
                skills: [],
                education: [],
                resumes: []
            });
        }
        return res.status(200).json(profile);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to retrieve profile.' });
    }
};

// PUT /api/profile
export const updateMyProfile = async (req, res) => {
    try {
        const { headline, skills, experienceYears, education, expectedCtc, portfolioLinks } = req.body;
        if (headline !== undefined && typeof headline !== 'string') {
            return res.status(400).json({
                error: 'Headline must be a text value.'
            });
        }

        if (headline && headline.length > 150) {
            return res.status(400).json({
                error: 'Headline cannot exceed 150 characters.'
            });
        }

        if (
            experienceYears !== undefined &&
            (!Number.isFinite(Number(experienceYears)) || Number(experienceYears) < 0)
        ) {
            return res.status(400).json({
                error: 'Experience years must be a valid non-negative number.'
            });
        }

        if (
            expectedCtc !== undefined &&
            (!Number.isFinite(Number(expectedCtc)) || Number(expectedCtc) < 0)
        ) {
            return res.status(400).json({
                error: 'Expected CTC must be a valid non-negative number.'
            });
        }

        if (skills !== undefined && !Array.isArray(skills) && typeof skills !== 'string') {
            return res.status(400).json({
                error: 'Skills must be an array or comma-separated text.'
            });
        }

        if (education !== undefined && !Array.isArray(education)) {
            return res.status(400).json({
                error: 'Education must be provided as an array.'
            });
        }

        let profile = await CandidateProfile.findOne({ userId: req.user._id });
        if (!profile) {
            profile = new CandidateProfile({ userId: req.user._id });
        }

        if (headline !== undefined) profile.headline = headline;
        if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
        if (expectedCtc !== undefined) profile.expectedCtc = Number(expectedCtc);

        if (skills !== undefined) {
            profile.skills = Array.isArray(skills)
                ? skills.map(s => s.trim()).filter(Boolean)
                : String(skills).split(',').map(s => s.trim()).filter(Boolean);
        }

        if (education !== undefined) {
            profile.education = education;
        }

        if (portfolioLinks !== undefined) {
            profile.portfolioLinks = Array.isArray(portfolioLinks)
                ? portfolioLinks
                : String(portfolioLinks).split(',').map(s => s.trim()).filter(Boolean);
        }

        await profile.save();

        return res.status(200).json({
            message: 'Profile updated successfully',
            profile
        });
    } catch (error) {
        console.error('updateMyProfile error:', error);
        return res.status(500).json({ error: 'Failed to update profile.' });
    }
};
