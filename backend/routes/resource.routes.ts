import { Router } from "express";
import { create, getOne, list, remove, update } from "../controllers/resource.controller";
import { authorizeApi } from "../middleware/api-auth";

const router = Router();

router.route("/:resource")
  .get(authorizeApi, list)
  .post(authorizeApi, create);

router.route("/:resource/:id")
  .get(authorizeApi, getOne)
  .patch(authorizeApi, update)
  .delete(authorizeApi, remove);

export default router;
