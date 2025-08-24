import multer from 'multer';

const storage = multer.diskStorage({}); //it will empty

export const upload = multer({storage});