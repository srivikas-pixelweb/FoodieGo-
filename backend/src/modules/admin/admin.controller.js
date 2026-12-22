const adminService = require("./admin.service");

const getAdminStats = async (req, res) => {
    try {
        const stats = await adminService.getAdminStats();

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch admin statistics"
        });
    }
};

module.exports = {
    getAdminStats
};