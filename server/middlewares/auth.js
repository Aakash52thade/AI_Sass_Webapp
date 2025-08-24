// middleware to check userId and hasPremium plan;

import { clerkClient } from "@clerk/express";

export const auth = async (req, res, next) => {
    try {
        //we get {userId, has} propery from req.auth()
        const authFn = req.auth;
        const { userId } = typeof authFn === 'function' ? await authFn() : { userId: null };
                          //if userId has that req, means user is register;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        // Fetch user to determine plan and usage
        const user = await clerkClient.users.getUser(userId);

        // Determine premium plan from Clerk metadata (supports either public or private metadata keys)
        const hasPremiumPlan = true
            user?.publicMetadata?.plan === 'premium' ||
            user?.privateMetadata?.plan === 'premium' ||
            user?.publicMetadata?.subscription === 'premium' ||
            user?.privateMetadata?.subscription === 'premium';

        // Handle free usage tracking for non-premium users
        if (!hasPremiumPlan) {
            req.free_usage = Number(user?.privateMetadata?.free_usage || 0);
        } else {
            // For premium users, ensure free_usage is reset to 0 (optional hygiene)
            try {
                if (user?.privateMetadata?.free_usage !== 0) {
                    await clerkClient.users.updateUserMetadata(userId, {
                        privateMetadata: {
                            ...user.privateMetadata,
                            free_usage: 0,
                        },
                    });
                }
            } catch (_) {
                // Non-fatal; continue
            }
            req.free_usage = 0;
        }

        req.plan = hasPremiumPlan ? "premium" : "free";
        req.userId = userId; // Also set userId for convenience
        next();

    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({success: false, message: 'Authentication failed'});
    }
}