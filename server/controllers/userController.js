import sql from "../config/db.js";

export const getUserCreations = async (req, res) => {
    try {
        const {userId} = req.auth();
        
        const creations = await sql`
            SELECT * FROM creations 
            WHERE user_id = ${userId}
            ORDER BY id DESC
            `;
        
        res.json({success: true, creations});
    } catch (error) {
        console.error('getUserCreations error:', error.message);
        res.status(500).json({success: false, message: error.message});
    }
}

export const getPublishedCreations = async (req, res) => {
    try {
        // Debug: Check what columns exist
        const columns = await sql`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'creations'
        `;
        console.log('Available columns:', columns);

        // Simple query without ORDER BY first
        const creations = await sql`
            SELECT * FROM creations WHERE publish = true
        `;
        
        console.log('Query result:', creations);
        res.json({success: true, creations});
    } catch (error) {
        console.error('Full error:', error);
        res.status(500).json({success: false, message: error.message});
    }
}

export const toggelLikeCreations = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {id} = req.body;

        if (!id) {
            return res.status(400).json({success: false, message: "Creation ID is required"});
        }

        // Check if creation exists
        const [creation] = await sql`SELECT * FROM creations WHERE id = ${id}`;

        if(!creation){
            return res.status(404).json({success: false, message: "Creation not found"});
        }

        // Initialize likes as empty array if null
        const currentLikes = creation.likes || [];
        const userIdStr = userId.toString();
        let updatedLikes;
        let message;
        let liked;
                
        if(currentLikes.includes(userIdStr)){
            updatedLikes = currentLikes.filter((user) => user !== userIdStr);
            message = 'Creation Unliked';
            liked = false;
        } else {
            updatedLikes = [...currentLikes, userIdStr];
            message = 'Creation Liked';
            liked = true;
        }

        const formattedArray = `{${updatedLikes.join(',')}}`;

        // Update the creation
        await sql`
            UPDATE creations 
            SET likes = ${formattedArray}::text[] 
            WHERE id = ${id}
        `;

        res.json({
            success: true, 
            message,
            liked,
            likesCount: updatedLikes.length
        });

    } catch (error) {
        console.error('Toggle like error:', error.message);
        res.status(500).json({success: false, message: error.message});
    }
}