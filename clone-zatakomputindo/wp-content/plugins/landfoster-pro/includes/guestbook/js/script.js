jQuery(document).ready(function ($) {
  $(this).find(':submit').removeAttr("disabled");
  LF = {
    ajaxurl: LF_WP.ajaxurl,
    nonce: LF_WP.lfNonce,
    textCounter: LF_WP.textCounter,
    textCounterNum: (LF_WP.textCounterNum !== '') ? LF_WP.textCounterNum : 300,
    jpages: LF_WP.jpages,
    numPerPage: (LF_WP.jPagesNum !== '') ? LF_WP.jPagesNum : 10,
    widthWrap: (LF_WP.widthWrap !== '') ? LF_WP.widthWrap : '',
    autoLoad: LF_WP.autoLoad,
    thanksComment: LF_WP.thanksComment,
    thanksReplyComment: LF_WP.thanksReplyComment,
    duplicateComment: LF_WP.duplicateComment,
    insertImage: LF_WP.insertImage,
    insertVideo: LF_WP.insertVideo,
    insertLink: LF_WP.insertLink,
    accept: LF_WP.accept,
    cancel: LF_WP.cancel,
    reply: LF_WP.reply,
    checkVideo: LF_WP.checkVideo,
    textWriteComment: LF_WP.textWriteComment,
    classPopularComment: LF_WP.classPopularComment,
  };

  //Remove duplicate comment box
  jQuery('.lf-wrap-comments').each(function (index, element) {
    var ids = jQuery('[id=\'' + this.id + '\']');
    if (ids.length > 1) {
      ids.slice(1).closest('.lf-wrapper').remove();
    }
  });

  //Remove id from input hidden comment_parent and comment_post_ID. Para prevenir duplicados
  jQuery('.lf-container-form [name="comment_parent"], .lf-container-form [name="comment_post_ID"]').each(function (index, input) {
    $(input).removeAttr('id');
  });


  // Textarea Counter Plugin
  // if (typeof jQuery.fn.textareaCount == 'function' && LF.textCounter == 'true') {
  //   $('.lf-textarea').each(function () {
  //     var textCount = {
  //       'maxCharacterSize': LF.textCounterNum,
  //       'originalStyle': 'lf-counter-info',
  //       'warningStyle': 'lf-counter-warn',
  //       'warningNumber': 20,
  //       'displayFormat': '#left'
  //     };
  //     $(this).textareaCount(textCount);
  //   });
  // }

  // PlaceHolder Plugin
  if (typeof jQuery.fn.placeholder == 'function') {
    $('.lf-wrap-form input, .lf-wrap-form textarea, #lf-modal input, #lf-modal textarea').placeholder();
  }
  // Autosize Plugin
  if (typeof autosize == 'function') {
    autosize($('textarea.lf-textarea'));
  }

  //Actualizamos alturas de los videos
  $('.lf-wrapper').each(function () {
    rezizeBoxComments_LF($(this));
    restoreIframeHeight($(this));
  });
  $(window).resize(function () {
    $('.lf-wrapper').each(function () {
      rezizeBoxComments_LF($(this));
      restoreIframeHeight($(this));
    });
  });

  // CAPTCHA
  if ($('.lf-captcha').length) {
    captchaValues = captcha_LF(9);
    $('.lf-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
  }

  // OBTENER COMENTARIOS

  $(document).delegate('a.lf-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LF($(this).attr('href'));
    var post_id = linkVars.post_id;
    var num_comments = linkVars.comments;
    var num_get_comments = linkVars.get;
    var order_comments = linkVars.order;
    $("#lf-wrap-commnent-" + post_id).slideToggle(200);
    var $container_comment = $('#lf-container-comment-' + post_id);
    if ($container_comment.length && $container_comment.html().length === 0) {
      getComments_LF(post_id, num_comments, num_get_comments, order_comments);
    }
    return false;
  });
  // CARGAR COMENTARIOS AUTOMÁTICAMENTE

  if ($('a.lf-link').length) {
    $('a.lf-link.auto-load-true').each(function () {
      $(this).click();
    });
  }

  //Mostrar - Ocultar Enlaces de Responder, Editar
  // $(document).delegate('li.lf-item-comment', 'mouseover mouseout', function (event) {
  //   event.stopPropagation();
  //   if (event.type === 'mouseover') {
  //     $(this).find('.lf-comment-actions:first').show();
  //   } else {
  //     $(this).find('.lf-comment-actions').hide();
  //   }
  // });

  //Cancelar acciones
  $(document).find('.lf-container-form').keyup(function (tecla) {
    post_id = $(this).find('form').attr('id').replace('commentform-', '');
    if (tecla.which == 27) {
      cancelCommentAction_LF(post_id);
    }
  });

  //Mostrar - Ocultar Enlaces de Responder, Editar
  $(document).delegate('input.lf-cancel-btn', 'click', function (event) {
    event.stopPropagation();
    post_id = $(this).closest('form').attr('id').replace('commentform-', '');
    cancelCommentAction_LF(post_id);
  });

  // RESPONDER COMENTARIOS
  $(document).delegate('.lf-reply-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LF($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    //Restauramos cualquier acción
    cancelCommentAction_LF(post_id);
    var form = $('#commentform-' + post_id);
    form.find('[name="comment_parent"]').val(comment_id);//input oculto con referencia al padre
    form.find('.lf-textarea').val('').attr('placeholder', LF_WP.reply + '. ESC (' + LF_WP.cancel + ')').focus();
    form.find('input[name="submit"]').addClass('lf-reply-action');
    $('#commentform-' + post_id).find('input.lf-cancel-btn').show();
    //scroll
    scrollThis_LF(form);

    return false;
  });

  //EDITAR COMENTARIOS
  $(document).delegate('.lf-edit-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LF($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    //Restauramos cualquier acción
    cancelCommentAction_LF(post_id);
    var form = $('#commentform-' + post_id);
    form.find('[name="comment_parent"]').val(comment_id);//input oculto con referencia al padre
    form.find('.lf-textarea').val('').focus();
    form.find('input[name="submit"]').addClass('lf-edit-action');
    //scroll
    scrollThis_LF(form);
    getCommentText_LF(post_id, comment_id);
  });

  //ELIMINAR COMENTARIOS
  $(document).delegate('.lf-delete-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LF($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    if (confirm(LF_WP.textMsgDeleteComment)) {
      deleteComment_LF(post_id, comment_id);
    }
  });

  $('input, textarea').focus(function (event) {
    $(this).removeClass('lf-error');
    $(this).siblings('.lf-error-info').hide();
  });

  // ENVIAR COMENTARIO
  $(document).on('submit', '.lf-container-form form', function (event) {
    event.preventDefault();
    $(this).find(':submit').attr("disabled", "disabled");
    $('input, textarea').removeClass('lf-error');
    var formID = $(this).attr('id');
    var post_id = formID.replace('commentform-', '');
    var form = $('#commentform-' + post_id);
    var link_show_comments = $('#lf-link-' + post_id);
    var num_comments = link_show_comments.attr('href').split('=')[2];
    var form_ok = true;

    // VALIDAR COMENTARIO
    var $content = form.find('textarea').val().replace(/\s+/g, ' ');
    //Si el comentario tiene menos de 2 caracteres no se enviará
    if ($content.length < 2) {
      form.find('.lf-textarea').addClass('lf-error');
      form.find('.lf-error-info-text').show();
      setTimeout(function () {
        form.find('.lf-error-info-text').fadeOut(500);
      }, 2500);
      $(this).find(':submit').removeAttr('disabled');
      return false;
    }
    else {
      // VALIDAR CAMPOS DE TEXTO
      if ($(this).find('input#author').length) {
        var $author = $(this).find('input#author');
        var $authorVal = $author.val().replace(/\s+/g, ' ');
        var $authorRegEx = /^[^?%$=\/]{1,30}$/i;

        if ($authorVal == ' ' || !$authorRegEx.test($authorVal)) {
          $author.addClass('lf-error');
          form.find('.lf-error-info-name').show();
          setTimeout(function () {
            form.find('.lf-error-info-name').fadeOut(500);
          }, 3000);
          form_ok = false;
        }
      }
      if ($(this).find('input#email').length) {
        var $emailRegEx = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,6}$/i;
        var $email = $(this).find('input#email');
        var $emailVal = $email.val().replace(/\s+/g, '');
        $email.val($emailVal);

        if (!$emailRegEx.test($emailVal)) {
          $email.addClass('lf-error');
          form.find('.lf-error-info-email').show();
          setTimeout(function () {
            form.find('.lf-error-info-email').fadeOut(500);
          }, 3000);
          form_ok = false;
        }
      }
      if (!form_ok) {
        $(this).find(':submit').removeAttr('disabled');
        return false;
      }

      // VALIDAR CAPTCHA
      if ($('.lf-captcha').length) {
        var captcha = $('#lf-captcha-value-' + post_id);
        form_ok = true;
        if (captcha.val() != (captchaValues.n1 + captchaValues.n2)) {
          form_ok = false;
          captcha.addClass('lf-error');
        }
        captchaValues = captcha_LF(9);
        $('.lf-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
        captcha.val('');
      }

      //Si el formulario está validado
      if (form_ok === true) {
        //Si no existe campo lo creamos
        if (!form.find('input[name="comment_press"]').length) {
          form.find('input[name="submit"]').after('<input type="hidden" name="comment_press" value="true">');
        }
        comment_id = form.find('[name="comment_parent"]').val();
        //Insertamos un nuevo comentario
        if (form.find('input[name="submit"]').hasClass('lf-edit-action')) {
          editComment_LF(post_id, comment_id);
        }
        else if (form.find('input[name="submit"]').hasClass('lf-reply-action')) {
          insertCommentReply_LF(post_id, comment_id, num_comments);
        }
        else {
          insertComment_LF(post_id, num_comments);
        }
        cancelCommentAction_LF(post_id);
      }
      $(this).find(':submit').removeAttr('disabled');
    }
    return false;
  });//end submit

  function getComments_LF(post_id, num_comments, num_get_comments, order_comments) {
    var status = $('#lf-comment-status-' + post_id);
    var $container_comments = $("ul#lf-container-comment-" + post_id);
    if (num_comments > 0) {
      jQuery.ajax({
        type: "POST",
        dataType: "html",// tipo de información que se espera de respuesta
        url: LF.ajaxurl,
        data: {
          action: 'get_comments',
          post_id: post_id,
          get: num_get_comments,
          order: order_comments,
          nonce: LF.nonce
        },
        beforeSend: function () {
          status.addClass('lf-loading').html('<span class="lfo-loading"></span>').show();
        },
        success: function (data) {
          status.removeClass('lf-loading').html('').hide();
          $container_comments.html(data);
          highlightPopularComments_LF(post_id, $container_comments);
          $container_comments.show();//Mostramos los Comentarios
          //Insertamos Paginación de Comentarios
          jPages_LF(post_id, LF.numPerPage);
          toggleMoreComments($container_comments);
        },
        error: function (jqXHR, textStatus, errorThrown) {
          clog('ajax error');
          clog('jqXHR');
          clog(jqXHR);
          clog('errorThrown');
          clog(errorThrown);
        },
        complete: function (jqXHR, textStatus) {
        }
      });//end jQuery.ajax
    }//end if
    return false;
  }//end function


  function highlightPopularComments_LF(post_id, $container_comments) {
    var order = $container_comments.data('order');
    if (order == 'likes' && $container_comments.hasClass('lf-multiple-comments lf-has-likes')) {
      var top_likes = $container_comments.find('>.lf-item-comment').eq(0).data('likes');
      var temp = false;
      $container_comments.find('>.lf-item-comment').each(function (index, comment) {
        if (!temp && $(comment).data('likes') == top_likes) {
          $(comment).addClass(LF.classPopularComment);
          temp = true;
        }
      });
    }
  }

  function jQFormSerializeArrToJson(formSerializeArr) {
    var jsonObj = {};
    jQuery.map(formSerializeArr, function (n, i) {
      jsonObj[n.name] = n.value;
    });

    return jsonObj;
  }

  function insertComment_LF(post_id, num_comments) {
    var link_show_comments = $('#lf-link-' + post_id);
    var comment_form = $('#commentform-' + post_id);
    var status = $('#lf-comment-status-' + post_id);
    var form_data = comment_form.serialize();//obtenemos los datos

    $.ajax({
      type: 'post',
      method: 'post',
      url: comment_form.attr('action'),
      data: form_data,
      dataType: "html",
      beforeSend: function () {
        status.addClass('lf-loading').html('<span class="lfo-loading"></span>').show();
      },
      success: function (data, textStatus) {
        cc('success data', data)
        status.removeClass('lf-loading').html('');
        if (data != "error") {
          status.html('<p class="lf-ajax-success">' + LF.thanksComment + '</p>');
          if (link_show_comments.find('span').length) {
            num_comments = String(parseInt(num_comments, 10) + 1);
            link_show_comments.find('span').html(num_comments);
          }
        }
        else {
          status.html('<p class="lf-ajax-error">Error processing your form</p>');
        }
        //Agregamos el nuevo comentario a la lista
        $('ul#lf-container-comment-' + post_id).prepend(data).show();
        //Actualizamos el Paginador
        jPages_LF(post_id, LF.numPerPage, true);
      },
      error: function (XMLHttpRequest, textStatus, errorThrown) {
        status.removeClass('lf-loading').html('<p class="lf-ajax-error" >' + LF.duplicateComment + '</p>');
      },
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lf-loading').fadeOut(600);
        }, 2500);
      }
    });//end ajax
    return false;
  }

  function insertCommentReply_LF(post_id, comment_id, num_comments) {
    var link_show_comments = $('#lf-link-' + post_id);
    var comment_form = $('#commentform-' + post_id);
    var status = $('#lf-comment-status-' + post_id);
    var item_comment = $('#lf-item-comment-' + comment_id);
    var form_data = comment_form.serialize();//obtenemos los datos

    $.ajax({
      type: 'post',
      method: 'post',
      url: comment_form.attr('action'),
      data: form_data,
      beforeSend: function () {
        status.addClass('lf-loading').html('<span class="lfo-loading"></span>').show();
      },
      success: function (data, textStatus) {
        cc('success data', data)
        status.removeClass('lf-loading').html('');
        if (data != "error") {
          status.html('<p class="lf-ajax-success">' + LF.thanksReplyComment + '</p>');
          if (link_show_comments.find('span').length) {
            num_comments = parseInt(num_comments, 10) + 1;
            link_show_comments.find('span').html(num_comments);
          }
          if (!item_comment.find('ul').length) {
            item_comment.append('<ul class="children"></ul>');
          }
          //Agregamos el nuevo comentario a la lista
          item_comment.find('ul').append(data);

          //scroll
          setTimeout(function () {
            scrollThis_LF(item_comment.find('ul li').last());
          }, 1000);
        }
        else {
          status.html('<p class="lf-ajax-error">Error in processing your form.</p>');
        }
      },
      error: function (XMLHttpRequest, textStatus, errorThrown) {
        status.html('<p class="lf-ajax-error" >' + LF.duplicateComment + '</p>');
      },
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lf-loading').fadeOut(600);
        }, 2500);
      }
    });//end ajax
    return false;

  }

  function editComment_LF(post_id, comment_id) {
    var form = $("#commentform-" + post_id);
    var status = $('#lf-comment-status-' + post_id);
    jQuery.ajax({
      type: "POST",
      //dataType: "html",
      url: LF.ajaxurl,
      data: {
        action: 'edit_comment_lf',
        post_id: post_id,
        comment_id: comment_id,
        comment_content: form.find('.lf-textarea').val(),
        nonce: LF.nonce
      },
      beforeSend: function () {
        status.addClass('lf-loading').html('<span class="lfo-loading"></span>').show();
      },
      success: function (result) {
        status.removeClass('lf-loading').html('');
        var data = jQuery.parseJSON(result);
        if (data.ok === true) {
          $('#lf-comment-' + comment_id).find('.lf-comment-text').html(data.comment_text);
          //scroll
          setTimeout(function () {
            scrollThis_LF($('#lf-comment-' + comment_id));
          }, 1000);
        }
        else {
          console.log("Errors: " + data.error);
        }
      },//end success
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lf-loading').fadeOut(600);
        }, 2500);
      }
    });//end jQuery.ajax
    return false;
  }

  function getCommentText_LF(post_id, comment_id) {
    var form = $("#commentform-" + post_id);
    var status = $('#lf-comment-status-' + post_id);
    jQuery.ajax({
      type: "POST",
      dataType: "html",
      url: LF.ajaxurl,
      data: {
        action: 'get_comment_text_lf',
        post_id: post_id,
        comment_id: comment_id,
        nonce: LF.nonce
      },
      beforeSend: function () {
        //status.addClass('lf-loading').html('<span class="lfo-loading"></span>').show();
      },
      success: function (data) {
        //status.removeClass('lf-loading').html('');
        if (data !== 'lf-error') {
          $('#lf-textarea-' + post_id).val(data);
          autosize.update($('#lf-textarea-' + post_id));
          //$('#commentform-'+post_id).find('input[name="submit"]').hide();
          $('#commentform-' + post_id).find('input.lf-cancel-btn').show();
        }
        else {

        }
      },//end success
      complete: function (jqXHR, textStatus) {
        //setTimeout(function(){
        //status.removeClass('lf-loading').hide();
        //},2500);
      }
    });//end jQuery.ajax
    return false;
  }//end function


  function deleteComment_LF(post_id, comment_id) {
    jQuery.ajax({
      type: "POST",
      dataType: "html",
      url: LF.ajaxurl,
      data: {
        action: 'delete_comment_lf',
        post_id: post_id,
        comment_id: comment_id,
        nonce: LF.nonce
      },
      beforeSend: function () {
      },
      success: function (data) {
        if (data === 'ok') {
          $('#lf-item-comment-' + comment_id).remove();
        }
      }//end success
    });//end jQuery.ajax
    return false;
  }//end function

  //MOSTRAR/OCULTAR MÁS COMENTARIOS
  function toggleMoreComments($container_comments) {
    //console.log("======================= toggleMoreComments ", $container_comments.attr('id'));
    var liComments = $container_comments.find('>li.depth-1.lf-item-comment');
    liComments.each(function (index, element) {
      var ulChildren = $(this).find('> ul.children');
      if (ulChildren.length && ulChildren.find('li').length > 3) {
        ulChildren.find('li:gt(2)').css('display', 'none');
        ulChildren.append('<a href="#" class="lf-load-more-comments">' + LF_WP.textLoadMore + '</a>');
      }
    });
  }

  $(document).delegate('a.lf-load-more-comments', 'click', function (e) {
    e.preventDefault();
    $(this).parent().find('li.lf-item-comment').fadeIn("slow");
    $(this).remove();
  });

  $(document).delegate('.lf-media-btns a', 'click', function (e) {
    e.preventDefault();
    var post_id = $(this).attr('href').split('=')[1].replace('&action', '');
    var $action = $(this).attr('href').split('=')[2];
    $('body').append('<div id="lf-overlay"></div>');
    $('body').append('<div id="lf-modal"></div>');
    $modalHtml = '<div id="lf-modal-wrap"><span id="lf-modal-close"></span><div id="lf-modal-header"><h3 id="lf-modal-title">Título</h3></div><div id="lf-modal-content"><p>Hola</p></div><div id="lf-modal-footer"><a id="lf-modal-ok-' + post_id + '" class="lf-modal-ok lf-modal-btn" href="#">' + LF.accept + '</a><a class="lf-modal-cancel lf-modal-btn" href="#">' + LF.cancel + '</a></div></div>';
    $("#lf-modal").append($modalHtml).fadeIn(250);

    switch ($action) {
      case 'url':
        $('#lf-modal').removeClass().addClass('lf-modal-url');
        $('#lf-modal-title').html(LF.insertLink);
        $('#lf-modal-content').html('<input type="text" id="lf-modal-url-link" class="lf-modal-input" placeholder="' + LF_WP.textUrlLink + '"/><input type="text" id="lf-modal-text-link" class="lf-modal-input" placeholder="' + LF_WP.textToDisplay + '"/>');
        break;

      case 'image':
        $('#lf-modal').removeClass().addClass('lf-modal-image');
        $('#lf-modal-title').html(LF.insertImage);
        $('#lf-modal-content').html('<input type="text" id="lf-modal-url-image" class="lf-modal-input" placeholder="' + LF_WP.textUrlImage + '"/><div id="lf-modal-preview"></div>');
        break;

      case 'video':
        $('#lf-modal').removeClass().addClass('lf-modal-video');
        $('#lf-modal-title').html(LF.insertVideo);
        $('#lf-modal-content').html('<input type="text" id="lf-modal-url-video" class="lf-modal-input" placeholder="' + LF_WP.textUrlVideo + '"/><div id="lf-modal-preview"></div>');
        $('#lf-modal-footer').prepend('<a id="lf-modal-verifique-video" class="lf-modal-verifique lf-modal-btn" href="#">' + LF.checkVideo + '</a>');
        break;
    }
  });//
  //acción Ok
  $(document).delegate('.lf-modal-ok', 'click', function (e) {
    e.preventDefault();
    $('#lf-modal input, #lf-modal textarea').removeClass('lf-error');
    var $action = $('#lf-modal').attr('class');
    var post_id = $(this).attr('id').replace('lf-modal-ok-', '');
    switch ($action) {
      case 'lf-modal-url':
        processUrl_LF(post_id);
        break;
      case 'lf-modal-image':
        processImage_LF(post_id);
        break;
      case 'lf-modal-video':
        processVideo_LF(post_id);
        break;
    }
    autosize.update($('.lf-textarea'));
    closeModal_LF();
    return false;
  });
  //eliminamos errores
  $(document).delegate('#lf-modal input, #lf-modal textarea', 'focus', function (e) {
    $(this).removeClass('lf-error');
  });

  function processUrl_LF(post_id) {
    var $ok = true;
    var $urlField = $('#lf-modal-url-link');
    var $textField = $('#lf-modal-text-link');
    if ($urlField.val().length < 1) {
      $ok = false;
      $urlField.addClass('lf-error');
    }
    if ($textField.val().length < 1) {
      $ok = false;
      $textField.addClass('lf-error');
    }
    if ($ok) {
      var $urlVal = $urlField.val().replace(/https?:\/\//gi, '');
      var link_show_comments = '<a href="http://' + $urlVal + '" title="' + $textField.val() + '" rel="nofollow" target="_blank">' + $textField.val() + '</a>';
      insertInTextArea_LF(post_id, link_show_comments);
    }
    return false;
  }

  function processImage_LF(post_id) {
    var $ok = true;
    var $urlField = $('#lf-modal-url-image');
    if ($urlField.val().length < 1) {
      $ok = false;
      $urlField.addClass('lf-error');
    }
    if ($ok) {
      var $urlVal = $urlField.val();
      var $image = '<img src="' + $urlVal + '" />';
      insertInTextArea_LF(post_id, $image);
    }
    return false;
  }

  //vista previa de imagen
  $(document).delegate('#lf-modal-url-image', 'change', function (e) {
    setTimeout(function () {
      $('#lf-modal-preview').html('<img src="' + $('#lf-modal-url-image').val() + '" />');
    }, 200);
  });

  function processVideo_LF(post_id) {
    var $ok = true;
    var $urlField = $('#lf-modal-url-video');
    if (!$('#lf-modal-preview').find('iframe').length) {
      $ok = false;
      $('#lf-modal-preview').html('<p class="lf-modal-error">Please check the video url</p>');
    }
    if ($ok) {
      var $video = '<p>' + $('#lf-modal-preview').find('input[type="hidden"]').val() + '</p>';
      insertInTextArea_LF(post_id, $video);
    }
    return false;
  }

  //vista previa de video
  $(document).delegate('#lf-modal-verifique-video', 'click', function (e) {
    e.preventDefault();
    var $urlVideo = $('#lf-modal-url-video');
    var $urlVideoVal = $urlVideo.val().replace(/\s+/g, '');
    $urlVideo.removeClass('lf-error');
    $(this).attr('id', '');//desactivamos el enlace

    if ($urlVideoVal.length < 1) {
      $urlVideo.addClass('lf-error');
      $('.lf-modal-video').find('a.lf-modal-verifique').attr('id', 'lf-modal-verifique-video');//activamos el enlace
      return false;
    }

    var data = 'url_video=' + $urlVideoVal;
    $.ajax({
      url: LF.ajaxurl,
      data: data + '&action=verificar_video_LF',
      type: "POST",
      dataType: "html",
      beforeSend: function () {
        $('#lf-modal-preview').html('<div class="lf-loading lf-loading-2"></div>');
      },
      success: function (data) {
        if (data != 'error') {
          $('#lf-modal-preview').html(data);
        } else {
          $('#lf-modal-preview').html('<p class="lf-modal-error">Invalid video url</p>');
        }
      },
      error: function (xhr) {
        $('#lf-modal-preview').html('<p class="lf-modal-error">Failed to process, try again</p>');
      },
      complete: function (jqXHR, textStatus) {
        $('.lf-modal-video').find('a.lf-modal-verifique').attr('id', 'lf-modal-verifique-video');//activamos el enlace
      }
    });//end ajax
  });

  function closeModal_LF() {
    $('#lf-overlay, #lf-modal').remove();
    return false;
  }

  //acción cancelar
  $(document).delegate('#lf-modal-close, .lf-modal-cancel', 'click', function (e) {
    e.preventDefault();
    closeModal_LF();
    return false;
  });

  function jPages_LF(post_id, $numPerPage, $destroy) {
    //Si existe el plugin jPages y está activado
    if (typeof jQuery.fn.jPages == 'function' && LF.jpages == 'true') {
      var $idList = 'lf-container-comment-' + post_id;
      var $holder = 'div.lf-holder-' + post_id;
      var num_comments = jQuery('#' + $idList + ' > li').length;
      if (num_comments > $numPerPage) {
        if ($destroy) {
          jQuery('#' + $idList).children().removeClass('animated jp-hidden');
        }
        jQuery($holder).jPages({
          containerID: $idList,
          previous: "← " + LF_WP.textNavPrev,
          next: LF_WP.textNavNext + " →",
          perPage: parseInt($numPerPage, 10),
          minHeight: false,
          keyBrowse: true,
          direction: "forward",
          animation: "fadeIn",
        });
      }//end if
    }//end if
    return false;
  }

  function captcha_LF($max) {
    if (!$max) $max = 5;
    return {
      n1: Math.floor(Math.random() * $max + 1),
      n2: Math.floor(Math.random() * $max + 1),
    };
  }

  function scrollThis_LF($this) {
    if ($this.length) {
      var $position = $this.offset().top;
      var $scrollThis = Math.abs($position - 200);
      $('html,body').animate({ scrollTop: $scrollThis }, 'slow');
    }
    return false;
  }

  function getUrlVars_LF(url) {
    var query = url.substring(url.indexOf('?') + 1);
    var parts = query.split("&");
    var params = {};
    for (var i = 0; i < parts.length; i++) {
      var pair = parts[i].split("=");
      params[pair[0]] = pair[1];
    }
    return params;
  }

  function cancelCommentAction_LF(post_id) {
    $('form#commentform-' + post_id).find('[name="comment_parent"]').val('0');
    $('form#commentform-' + post_id).find('.lf-textarea').val('').attr('placeholder', LF.textWriteComment);
    $('form#commentform-' + post_id).find('input[name="submit"]').removeClass();
    $('form#commentform-' + post_id).find('input.lf-cancel-btn').hide();
    autosize.update($('#lf-textarea-' + post_id));
    $('input, textarea').removeClass('lf-error');
    captchaValues = captcha_LF(9);
    $('.lf-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
  }

  function restoreIframeHeight(wrapper) {
    var widthWrapper = LF.widthWrap ? parseInt(LF.widthWrap, 10) : wrapper.outerWidth();
    // if(widthWrapper >= 321 ) {
    // 	wrapper.find('iframe').attr('height','250px');
    // } else {
    // 	wrapper.find('iframe').attr('height','160px');
    // }
  }

  function rezizeBoxComments_LF(wrapper) {
    var widthWrapper = LF.widthWrap ? parseInt(LF.widthWrap, 10) : wrapper.outerWidth();
    if (widthWrapper <= 480) {
      wrapper.addClass('lf-full');
    } else {
      wrapper.removeClass('lf-full');
    }
  }

  function insertInTextArea_LF(post_id, $value) {
    //Get textArea HTML control
    var $fieldID = document.getElementById('lf-textarea-' + post_id);

    //IE
    if (document.selection) {
      $fieldID.focus();
      var sel = document.selection.createRange();
      sel.text = $value;
      return;
    }
    //Firefox, chrome, mozilla
    else if ($fieldID.selectionStart || $fieldID.selectionStart == '0') {
      var startPos = $fieldID.selectionStart;
      var endPos = $fieldID.selectionEnd;
      var scrollTop = $fieldID.scrollTop;
      $fieldID.value = $fieldID.value.substring(0, startPos) + $value + $fieldID.value.substring(endPos, $fieldID.value.length);
      $fieldID.focus();
      $fieldID.selectionStart = startPos + $value.length;
      $fieldID.selectionEnd = startPos + $value.length;
      $fieldID.scrollTop = scrollTop;
    }
    else {
      $fieldID.value += textArea.value;
      $fieldID.focus();
    }
  }

  // LIKE COMMENTS
  $(document).delegate('a.lf-rating-link', 'click', function (e) {
    e.preventDefault();
    var comment_id = $(this).attr('href').split('=')[1].replace('&method', '');
    var $method = $(this).attr('href').split('=')[2];
    commentRating_LF(comment_id, $method);
    return false;
  });

  function commentRating_LF(comment_id, $method) {
    var $ratingCount = $('#lf-comment-' + comment_id).find('.lf-rating-count');
    var $currentLikes = $ratingCount.text();
    jQuery.ajax({
      type: 'POST',
      url: LF.ajaxurl,
      data: {
        action: 'comment_rating',
        comment_id: comment_id,
        method: $method,
        nonce: LF.nonce
      },
      beforeSend: function () {
        $ratingCount.html('').addClass('lfo-loading');
      },
      success: function (result) {
        var data = $.parseJSON(result);
        if (data.success === true) {
          $ratingCount.html(data.likes).attr('title', data.likes + ' ' + LF_WP.textLikes);
          if (data.likes < 0) {
            $ratingCount.removeClass().addClass('lf-rating-count lf-rating-negative');
          }
          else if (data.likes > 0) {
            $ratingCount.removeClass().addClass('lf-rating-count lf-rating-positive');
          }
          else {
            $ratingCount.removeClass().addClass('lf-rating-count lf-rating-neutral');
          }
        } else {
          $ratingCount.html($currentLikes);
        }
      },
      error: function (xhr) {
        $ratingCount.html($currentLikes);
      },
      complete: function (data) {
        $ratingCount.removeClass('lfo-loading');
      }//end success

    });//end jQuery.ajax
  }

  function clog(msg) {
    console.log(msg);
  }

  function cc(msg, msg2) {
    console.log(msg, msg2);
  }

  // show and hide note
    $(document).delegate('a.lf_note_button','click',function (e) {
        e.preventDefault();
       var note_area = $(this).closest('.lf-select-attending').find('.lf_note_texarea');
        note_area.toggleClass('active');
    })
});//end ready


function gotoTop() {
    var elmnt = document.getElementById("lf-box");
    elmnt.scrollTop = 0;
}


jQuery("document").ready(function() {
  // var iHeight = $("#lf-box").height();
  // $(this).addClass("jp-show");
  // $(this).removeClass("jp-hidden");

  // $('.li').removeClass('jp-hidden');
  // $('.li').addClass("jp-show");

 jQuery('.lf-container-comments li.comment').addClass('jp-show');
  // $(this).parent().addClass('jp-hidden');

 



  // var msg = 'DIV height is :<b> ' + iHeight + 'px</b> and ScrollHeight is :<b>' + iScrollHeight + 'px</b>';

  // $("span").html(msg);

});
