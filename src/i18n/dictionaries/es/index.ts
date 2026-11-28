import { common } from "./common";
import { publicDict } from "./public";
import { legal } from "./legal";
import { account } from "./account";
import { admin } from "./admin";

const es = {
  ...common,
  ...publicDict,
  ...legal,
  Account: {
    ...account,
    admin,
  },
};

export default es;
