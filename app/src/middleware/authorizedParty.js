const jwt = require('jsonwebtoken');
const Problem = require('api-problem');

/** Authorized Party Middleware
 *  This middleware will add a property to the request: authorizedParty.
 *
 *  We will use the azp (Authorized Party) from the JWT and store that as
 *  authorizedParty.
 *
 * @see module:keycloak
 */

const authorizedParty = async (req, res, next) => {
  const token = (req.get('authorization') || '').slice(7);
  req.authorizedParty = jwt.decode(token)?.azp;
  next();
};

/** Authorized Party Validator Middleware
 *
 *  This middleware must be called after our keycloak protect and after authorizedParty middleware.
 *
 *  This middleware will check if the authorized party token is on the request.
 *
 * @see module:keycloak
 */

const authorizedPartyValidator = async (req, res, next) => {
  try {
    if (!req.authorizedParty) throw Error('No AZP');
  } catch (err) {
    return new Problem(400, {
      detail: 'Could not determine Authorized Party'
    }).send(res);
  }
  next();
};

module.exports = { authorizedParty, authorizedPartyValidator };
