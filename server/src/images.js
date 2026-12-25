/* ==================================================
   IMAGES
   The dashboard makes every image smaller and turns it
   into JPEG. They are saved in the database, because many
   hosts delete the files of the server on every update.
================================================== */

import { z } from "zod";
import { db } from "./db.js";
import { ApiError } from "./errors.js";

const isJpeg = data => Buffer.isBuffer(data) && data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));

// Returns the path that is saved in the product
export async function saveImage(data) {

    // Check the file itself, because the sender can lie about its type
    if (!isJpeg(data)) {
        throw new ApiError(400, "INVALID_IMAGE", "This image could not be read. Try another one.");
    }

    const { id } = await db.image.create({ data: { data } });

    return `/uploads/${id}`;
}

export async function getImage(id) {

    if (!z.uuid().safeParse(id).success) {
        return null;
    }

    const image = await db.image.findUnique({ where: { id } });

    return image && Buffer.from(image.data);
}
