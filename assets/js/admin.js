jQuery(document).ready(function($) {
    if (typeof lemovecataAdmin === 'undefined') {
        return;
    }

    let currentPage = 1;
    let isLoading = false;
    let isLoadingTerms = false;
    let pendingTermsCallback = null;
    let isInitializing = true;

    const i18n = lemovecataAdmin.i18n || {};
    const postTypes = lemovecataAdmin.postTypes || {};

    function escapeHtml(text) {
        if (text === null || text === undefined) {
            return '';
        }
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function showNotice(message, type) {
        $('#lemovecata-notice')
            .removeClass('notice-success notice-error')
            .addClass(type === 'success' ? 'notice-success' : 'notice-error')
            .show()
            .find('p')
            .text(message);
    }

    function getPostType() {
        return $('#lemovecata-post-type').val();
    }

    function getTaxonomy() {
        return $('#lemovecata-taxonomy').val();
    }

    function populateTaxonomySelect(postType) {
        const $taxSelect = $('#lemovecata-taxonomy');
        const config = postTypes[postType];

        $taxSelect.empty();

        if (!config || !config.taxonomies) {
            return;
        }

        Object.keys(config.taxonomies).forEach(function(taxonomy) {
            const label = config.taxonomies[taxonomy].label;
            $taxSelect.append(
                $('<option></option>').val(taxonomy).text(label)
            );
        });

        const defaultTax = postType === lemovecataAdmin.defaultPostType
            ? lemovecataAdmin.defaultTaxonomy
            : $taxSelect.val();

        if (defaultTax) {
            $taxSelect.val(defaultTax);
        }

        const taxLabel = config.taxonomies[$taxSelect.val()]
            ? config.taxonomies[$taxSelect.val()].label
            : i18n.currentTerms;
        $('#lemovecata-terms-column').text(taxLabel);
    }

    function fillTermSelect($select, terms, placeholder) {
        $select.empty();
        $select.append($('<option></option>').val('').text(placeholder));

        terms.forEach(function(term) {
            $select.append(
                $('<option></option>')
                    .val(term.id)
                    .text(term.name + ' (' + term.count + ')')
            );
        });
    }

    function applyTerms(terms, callback) {
        fillTermSelect($('#lemovecata-filter-term'), terms, i18n.allTerms);
        fillTermSelect($('#lemovecata-target-term'), terms, i18n.selectTarget);

        const taxLabel = postTypes[getPostType()] &&
            postTypes[getPostType()].taxonomies[getTaxonomy()]
            ? postTypes[getPostType()].taxonomies[getTaxonomy()].label
            : i18n.currentTerms;
        $('#lemovecata-terms-column').text(taxLabel);

        if (typeof callback === 'function') {
            callback();
        }
    }

    function getAjaxErrorMessage(xhr) {
        if (xhr && (xhr.responseText === '0' || xhr.responseText === '-1')) {
            return i18n.unauthorized || i18n.loadFailed;
        }
        return i18n.loadFailed;
    }

    function loadTerms(callback) {
        if (isLoadingTerms) {
            pendingTermsCallback = callback;
            return;
        }
        isLoadingTerms = true;

        const taxonomy = getTaxonomy();
        if (!taxonomy) {
            isLoadingTerms = false;
            showNotice(i18n.loadFailed, 'error');
            return;
        }

        $.ajax({
            url: lemovecataAdmin.ajaxUrl,
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'lemovecata_get_terms',
                _ajax_nonce: lemovecataAdmin.getPostsNonce,
                post_type: getPostType(),
                taxonomy: taxonomy
            },
            success: function(response) {
                if (response && response.success && response.data) {
                    applyTerms(response.data.terms || [], callback);
                } else {
                    showNotice((response && response.data && response.data.message) || i18n.loadFailed, 'error');
                }
            },
            error: function(xhr) {
                showNotice(getAjaxErrorMessage(xhr), 'error');
            },
            complete: function() {
                isLoadingTerms = false;
                if (pendingTermsCallback) {
                    const next = pendingTermsCallback;
                    pendingTermsCallback = null;
                    loadTerms(next);
                }
            }
        });
    }

    function loadPosts() {
        if (isLoading) {
            return;
        }
        isLoading = true;

        const $form = $('#lemovecata-form');
        const search = $form.find('input[name="search"]').val();
        const category = $form.find('#lemovecata-filter-term').val();

        $('.lemovecata-loading').show();
        $('#lemovecata-posts-list').empty();
        $('#lemovecata-pagination').empty();
        $('#lemovecata-select-all').prop('checked', false);

        const taxonomy = getTaxonomy();
        if (!taxonomy) {
            isLoading = false;
            $('.lemovecata-loading').hide();
            showNotice(i18n.loadFailed, 'error');
            return;
        }

        $.ajax({
            url: lemovecataAdmin.ajaxUrl,
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'lemovecata_get_posts',
                _ajax_nonce: lemovecataAdmin.getPostsNonce,
                post_type: getPostType(),
                taxonomy: taxonomy,
                search: search,
                category: category,
                page: currentPage,
                per_page: 20
            },
            success: function(response) {
                if (!response || !response.success || !response.data) {
                    showNotice((response && response.data && response.data.message) || i18n.loadFailed, 'error');
                    return;
                }

                const posts = response.data.posts;
                const totalPages = response.data.total_pages;
                const totalPosts = response.data.total_posts;

                if (posts.length === 0) {
                    $('#lemovecata-posts-list').html(
                        '<tr><td colspan="5" class="no-items">' + escapeHtml(i18n.noPosts) + '</td></tr>'
                    );
                    return;
                }

                const rows = posts.map(function(post) {
                    const categories = (post.categories || []).map(escapeHtml).join(', ');
                    return (
                        '<tr>' +
                            '<th scope="row" class="check-column">' +
                                '<input type="checkbox" name="posts[]" value="' + escapeHtml(post.ID) + '" />' +
                            '</th>' +
                            '<td>' + escapeHtml(post.post_title) + '</td>' +
                            '<td>' + categories + '</td>' +
                            '<td>' + escapeHtml(post.post_author) + '</td>' +
                            '<td>' + escapeHtml(post.post_date) + '</td>' +
                        '</tr>'
                    );
                });

                $('#lemovecata-posts-list').html(rows.join(''));

                if (totalPages > 1) {
                    let pagination = '<span class="displaying-num">' + escapeHtml(totalPosts) + '</span>';

                    if (currentPage > 1) {
                        pagination += '<a class="prev-page button" href="#" data-page="' + (currentPage - 1) + '"><span>‹</span></a>';
                    }

                    for (let i = 1; i <= totalPages; i++) {
                        if (
                            i === 1 ||
                            i === totalPages ||
                            (i >= currentPage - 2 && i <= currentPage + 2)
                        ) {
                            const currentClass = i === currentPage ? ' current' : '';
                            pagination += '<span class="page-numbers' + currentClass + '" data-page="' + i + '">' + i + '</span>';
                        } else if (i === currentPage - 3 || i === currentPage + 3) {
                            pagination += '<span class="page-numbers dots">...</span>';
                        }
                    }

                    if (currentPage < totalPages) {
                        pagination += '<a class="next-page button" href="#" data-page="' + (currentPage + 1) + '"><span>›</span></a>';
                    }

                    $('#lemovecata-pagination').html(pagination);
                }
            },
            error: function(xhr) {
                showNotice(getAjaxErrorMessage(xhr), 'error');
            },
            complete: function() {
                isLoading = false;
                $('.lemovecata-loading').hide();
                updateMoveButtonState();
            }
        });
    }

    function updateMoveButtonState() {
        const $form = $('#lemovecata-form');
        const postsSelected = $form.find('input[name="posts[]"]:checked').length > 0;
        const categorySelected = $form.find('#lemovecata-target-term').val();
        $form.find('#lemovecata-move').prop('disabled', !(postsSelected && categorySelected));
    }

    function onContextChange() {
        currentPage = 1;
        loadTerms(function() {
            loadPosts();
        });
    }

    $('#lemovecata-search').on('click', function() {
        currentPage = 1;
        loadPosts();
    });

    $('#lemovecata-form input[name="search"]').on('keypress', function(e) {
        if (e.which === 13) {
            e.preventDefault();
            currentPage = 1;
            loadPosts();
        }
    });

    $('#lemovecata-filter-term').on('change', function() {
        currentPage = 1;
        loadPosts();
    });

    $(document).on('click', '.page-numbers[data-page], .prev-page[data-page], .next-page[data-page]', function(e) {
        e.preventDefault();
        const page = parseInt($(this).data('page'), 10);
        if (!page || page === currentPage) {
            return;
        }
        currentPage = page;
        loadPosts();
    });

    $('#lemovecata-select-all').on('change', function() {
        const checked = $(this).prop('checked');
        $('#lemovecata-form input[name="posts[]"]').prop('checked', checked);
        updateMoveButtonState();
    });

    $('#lemovecata-form').on('change', 'input[name="posts[]"], #lemovecata-target-term', updateMoveButtonState);

    $('#lemovecata-form').on('submit', function(e) {
        e.preventDefault();

        const $form = $(this);
        const selectedPosts = $form.find('input[name="posts[]"]:checked');

        if (selectedPosts.length === 0) {
            showNotice(i18n.selectPosts, 'error');
            return false;
        }

        const maxBatch = lemovecataAdmin.maxMoveBatch || 100;
        if (selectedPosts.length > maxBatch) {
            showNotice(
                (i18n.batchLimit || '每次最多移动 %1$d 篇')
                    .replace('%1$d', maxBatch)
                    .replace('%d', maxBatch),
                'error'
            );
            return false;
        }

        const targetCategory = $form.find('#lemovecata-target-term').val();
        if (!targetCategory) {
            showNotice(i18n.selectTargetError, 'error');
            return false;
        }

        if (!confirm(lemovecataAdmin.confirmMessage)) {
            return false;
        }

        const postIds = selectedPosts.map(function() {
            return $(this).val();
        }).get();

        const keepOriginal = $form.find('input[name="keep_original"]').prop('checked');

        $form.find('#lemovecata-move').prop('disabled', true);

        $.ajax({
            url: lemovecataAdmin.ajaxUrl,
            type: 'POST',
            data: {
                action: 'lemovecata_move_posts',
                _ajax_nonce: lemovecataAdmin.movePostsNonce,
                post_type: getPostType(),
                taxonomy: getTaxonomy(),
                posts: postIds,
                target_category: targetCategory,
                keep_original: keepOriginal ? '1' : '0'
            },
            success: function(response) {
                if (response.success) {
                    showNotice(response.data.message, 'success');
                    loadPosts();
                } else {
                    showNotice(response.data?.message || i18n.moveFailed, 'error');
                }
            },
            error: function() {
                showNotice(i18n.moveFailed, 'error');
            },
            complete: function() {
                updateMoveButtonState();
            }
        });

        return false;
    });

    function initPage() {
        const defaultPostType = lemovecataAdmin.defaultPostType || getPostType();
        $('#lemovecata-post-type').val(defaultPostType);
        populateTaxonomySelect(defaultPostType);

        const initialTerms = Array.isArray(lemovecataAdmin.initialTerms)
            ? lemovecataAdmin.initialTerms
            : [];

        applyTerms(initialTerms, function() {
            loadPosts();
        });

        isInitializing = false;
    }

    $('#lemovecata-post-type').on('change', function() {
        if (isInitializing) {
            return;
        }
        populateTaxonomySelect(getPostType());
        onContextChange();
    });

    $('#lemovecata-taxonomy').on('change', function() {
        if (isInitializing) {
            return;
        }
        onContextChange();
    });

    initPage();
});
