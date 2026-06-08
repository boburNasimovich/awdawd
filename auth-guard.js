// Redirect to login if no user
(function(){
  if(!DB.currentUser()){
    location.href = "login.html";
  }
})();