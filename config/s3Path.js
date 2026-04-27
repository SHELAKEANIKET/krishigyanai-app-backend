export const getS3UploadPath = (fieldname) => {
    switch (fieldname) {
        case "productImages":
            return { scope: "public", folder: "products" };

        case "productVideos":
            return { scope: "public", folder: "products" };

        case "cropImages":
            return { scope: "public", folder: "crops" };

        case "postImage":
            return { scope: "public", folder: "posts" };

        case "profileImage":
            return { scope: "public", folder: "profiles" };

        case "diagnosisImage":
            return { scope: "public", folder: "diagnosisReports" };

        default:
            return { scope: "private", folder: "others" };
    }
};
