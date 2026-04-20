export const getS3UploadPath = (fieldname) => {
    switch (fieldname) {
        case "images":
        case "images[]":
            return { scope: "public", folder: "products" };

        case "productImages":
            return { scope: "public", folder: "products" };

        case "productVideos":
            return { scope: "public", folder: "productVideos" };

        case "cropImages":
            return { scope: "public", folder: "crops" };

        case "postImage":
            return { scope: "public", folder: "posts" };

        case "profileImage":
            return { scope: "public", folder: "profiles" };

        case "inquiryPhoto":
            return { scope: "public", folder: "inquiry-photos" };

        case "diagnosisImage":
            return { scope: "public", folder: "diagnosisReports" };

        default:
            return { scope: "private", folder: "others" };
    }
};
