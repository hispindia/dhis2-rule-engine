// Supplies built-ins used by Chevrotain 13 when the runtime lacks them
// (Node.js 18-20, older browsers, React Native/Hermes). Native implementations
// are never replaced. This module must be evaluated before Chevrotain.

function define(target, name, value) {
  Object.defineProperty(target, name, {
    value: value,
    writable: true,
    enumerable: false,
    configurable: true
  });
}

function toPropertyKey(value) {
  if (value !== null && (typeof value === "object" || typeof value === "function")) {
    var toPrimitive = typeof Symbol === "function" && Symbol.toPrimitive
      ? value[Symbol.toPrimitive]
      : undefined;
    if (toPrimitive !== undefined) {
      value = toPrimitive.call(value, "string");
    } else {
      var ordinary = value.toString;
      var result;
      var converted = false;
      if (typeof ordinary === "function") {
        result = ordinary.call(value);
        converted = result === null || (typeof result !== "object" && typeof result !== "function");
      }
      if (!converted) {
        var valueOf = value.valueOf;
        if (typeof valueOf === "function") {
          result = valueOf.call(value);
          converted = result === null || (typeof result !== "object" && typeof result !== "function");
        }
      }
      if (!converted) {
        throw new TypeError("Cannot convert object to primitive value");
      }
      value = result;
    }
    if (value !== null && (typeof value === "object" || typeof value === "function")) {
      throw new TypeError("Cannot convert object to primitive value");
    }
  }
  return typeof value === "symbol" ? value : String(value);
}

// Object.groupBy: ES2024, Node.js 21+.
if (!Object.groupBy) {
  var groupMethods = {
    groupBy: function groupBy(items, callbackfn) {
      if (items === null || items === undefined) {
        throw new TypeError("Cannot convert null or undefined to object");
      }
      if (typeof callbackfn !== "function") {
        throw new TypeError("callbackfn is not a function");
      }
      var groups = Object.create(null);
      var k = 0;
      for (var value of items) {
        var key = toPropertyKey(callbackfn(value, k));
        if (Object.prototype.hasOwnProperty.call(groups, key)) {
          groups[key].push(value);
        } else {
          groups[key] = [value];
        }
        k++;
      }
      return groups;
    }
  };
  define(Object, "groupBy", groupMethods.groupBy);
}

// Object.hasOwn: ES2022, Node.js 16.9+.
if (!Object.hasOwn) {
  var hasOwnMethods = {
    hasOwn: function hasOwn(object, property) {
      if (object === null || object === undefined) {
        throw new TypeError("Cannot convert null or undefined to object");
      }
      var target = Object(object);
      var key = toPropertyKey(property);
      return Object.prototype.hasOwnProperty.call(target, key);
    }
  };
  define(Object, "hasOwn", hasOwnMethods.hasOwn);
}

// Array.prototype.at: ES2022, Node.js 16.6+.
if (!Array.prototype.at) {
  var atMethods = {
    at: function at(index) {
      if (this === null || this === undefined) {
        throw new TypeError("Cannot convert null or undefined to object");
      }
      var target = Object(this);
      var rawLength = target.length;
      if (typeof rawLength === "bigint") {
        throw new TypeError("Cannot convert a BigInt value to a number");
      }
      var length = Number(rawLength);
      length = isNaN(length) || length <= 0 ? 0 : Math.min(Math.floor(length), 9007199254740991);
      if (typeof index === "bigint") {
        throw new TypeError("Cannot convert a BigInt value to a number");
      }
      var relative = Number(index);
      if (isNaN(relative)) {
        relative = 0;
      } else if (relative !== Infinity && relative !== -Infinity) {
        relative = relative < 0 ? Math.ceil(relative) : Math.floor(relative);
      }
      var k = relative >= 0 ? relative : length + relative;
      if (k < 0 || k >= length) {
        return undefined;
      }
      return target[k];
    }
  };
  define(Array.prototype, "at", atMethods.at);
}
