const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { jwtAuthMiddleware } = require('../jwt');
const Candidate = require('../models/candidate');

const checkAdminRole = async (userID) => {
    try {
        const user = await User.findById(userID);
        return user?.role === 'admin';
    } catch (err) {
        return false;
    }
};


router.get('/vote/count', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ voteCount: -1 });

        const voteRecord = candidates.map(({ party, voteCount }) => ({
            party,
            count: voteCount
        }));

        res.status(200).json(voteRecord);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.post('/', jwtAuthMiddleware, async (req, res) => {
    try {
        const isAdmin = await checkAdminRole(req.user.id);
        if (!isAdmin) return res.status(403).json({ message: 'User does not have admin role' });

        const newCandidate = new Candidate(req.body);
        const response = await newCandidate.save();

        res.status(201).json({ response });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.put('/:candidateID', jwtAuthMiddleware, async (req, res) => {
    try {
        const isAdmin = await checkAdminRole(req.user.id);
        if (!isAdmin) return res.status(403).json({ message: 'User does not have admin role' });

        const response = await Candidate.findByIdAndUpdate(
            req.params.candidateID,
            req.body,
            { new: true, runValidators: true }
        );

        if (!response) return res.status(404).json({ error: 'Candidate not found' });
             
        res.status(200).json(response);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.delete('/:candidateID', jwtAuthMiddleware, async (req, res) => {
    try {
        const isAdmin = await checkAdminRole(req.user.id);
        if (!isAdmin) return res.status(403).json({ message: 'User does not have admin role' });

        const response = await Candidate.findByIdAndDelete(req.params.candidateID);

        if (!response) return res.status(404).json({ error: 'Candidate not found' });

        res.status(200).json(response);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.get('/vote/:candidateID', jwtAuthMiddleware, async (req, res) => {
    const candidateID = req.params.candidateID;
    const userId = req.user.id;

    try {
        const [candidate, user] = await Promise.all([
            Candidate.findById(candidateID),
            User.findById(userId)
        ]);

        if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.role === 'admin') return res.status(403).json({ message: 'Admin is not allowed to vote' });
        if (user.isVoted) return res.status(400).json({ message: 'You have already voted' });

        candidate.votes.push({ user: userId });
        candidate.voteCount++;
        user.isVoted = true;

        await Promise.all([candidate.save(), user.save()]);

        res.status(200).json({ message: 'Vote recorded successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.get('/', async (req, res) => {
    try {
        const candidates = await Candidate.find({}, 'name party');
        res.status(200).json(candidates);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
